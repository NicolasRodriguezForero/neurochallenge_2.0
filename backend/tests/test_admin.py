"""Panel de administración."""

import uuid
from datetime import datetime, timedelta, timezone

import pytest

from app.db import create_admin_user
from app.db.session import SessionLocal
from app.models import Partida, User


def crear(nombre, jugo_hace=None, creada_hace=100, **datos):
    """Una cuenta con su última partida hace tantos días."""
    ahora = datetime.now(timezone.utc)
    with SessionLocal() as db:
        cuenta = User(
            username=nombre, email=f"{nombre}@example.com", password="!",
            created_at=(ahora - timedelta(days=creada_hace)).replace(tzinfo=None), **datos,
        )
        db.add(cuenta)
        db.flush()
        for dias in () if jugo_hace is None else (jugo_hace, 90):
            db.add(Partida(
                id=uuid.uuid4(), user_id=cuenta.id, juego="tinta", modo="practica", valor=10,
                puntos=20, entrada="raton", creada=ahora - timedelta(days=dias),
            ))
        db.commit()
        return str(cuenta.id)


@pytest.fixture
def admin(cliente, usuario):
    with SessionLocal() as db:
        db.query(User).update({"is_superuser": True})
        db.commit()
    cliente.post("/api/users/login", json={"email": usuario["email"], "password": usuario["password"]})
    return cliente


def test_solo_entra_administracion(cliente, usuario):
    cuenta = crear("grace")
    rutas = [
        ("GET", "/api/admin/cuentas", None),
        ("PUT", f"/api/admin/cuentas/{cuenta}/suspension", {"suspendida": True}),
        ("POST", f"/api/admin/cuentas/{cuenta}/borrar", {"username": "grace"}),
    ]
    for metodo, ruta, datos in rutas:
        assert cliente.request(metodo, ruta, json=datos).status_code == 401
    cliente.post("/api/users/login", json={"email": usuario["email"], "password": usuario["password"]})
    for metodo, ruta, datos in rutas:
        assert cliente.request(metodo, ruta, json=datos).status_code == 403


def test_clasifica_por_la_ultima_partida(admin):
    crear("constante", 2)
    crear("activa", 9)
    crear("ocasional", 20)
    crear("inactiva", 31)
    crear("nunca", None)
    crear("nueva", None, creada_hace=5)
    crear("suspendida", 1, suspendida=datetime.now(timezone.utc))
    panel = admin.get("/api/admin/cuentas").json()
    estados = {c["username"]: c["estado"] for c in panel["cuentas"]}
    assert estados == {
        "ada": "nueva", "constante": "constante", "activa": "activa", "ocasional": "ocasional",
        "inactiva": "inactiva", "nunca": "inactiva", "nueva": "nueva", "suspendida": "suspendida",
    }
    assert panel["resumen"] == {
        "constante": 1, "activa": 1, "ocasional": 1, "inactiva": 2, "nueva": 2, "suspendida": 1,
    }
    assert panel["recientes"] == 2
    activas = admin.get("/api/admin/cuentas?estado=activa").json()["cuentas"]
    assert {c["username"] for c in activas} == {"activa", "constante"}
    buscadas = admin.get("/api/admin/cuentas?buscar=CONST").json()["cuentas"]
    assert [(c["username"], c["partidas"]) for c in buscadas] == [("constante", 2)]


def test_no_muestra_datos_personales(admin):
    crear("grace", 1)
    respuesta = admin.get("/api/admin/cuentas")
    assert "example.com" not in respuesta.text
    assert set(respuesta.json()["cuentas"][0]) == {
        "id", "username", "creada", "ultima", "partidas", "estado", "admin",
    }


def test_reparte_en_paginas(admin):
    for i in range(51):
        crear(f"jugador{i}")
    primera = admin.get("/api/admin/cuentas").json()
    segunda = admin.get("/api/admin/cuentas?pagina=1").json()
    assert (len(primera["cuentas"]), primera["hay_mas"]) == (50, True)
    assert (len(segunda["cuentas"]), segunda["hay_mas"]) == (2, False)


def test_suspender_saca_de_la_cuenta_y_de_los_rankings(admin, usuario):
    datos = {"username": "grace", "email": "grace@example.com", "password": "secreta123"}
    entrada = {"email": datos["email"], "password": datos["password"]}
    sesion_admin = admin.cookies.get("nc_sesion")
    cuenta = admin.post("/api/users/register", json=datos).json()["id"]
    sesion_grace = admin.cookies.get("nc_sesion")
    with SessionLocal() as db:
        db.query(User).filter(User.id == cuenta).update({"perfil_publico": True})
        db.add(Partida(
            id=uuid.uuid4(), user_id=cuenta, juego="tinta", modo="practica", valor=10, puntos=20,
            entrada="raton",
        ))
        db.commit()
    ranking = "/api/rankings/juego/tinta?entrada=raton"

    def con(sesion):
        admin.cookies.clear()
        admin.cookies.set("nc_sesion", sesion)
        return admin

    ruta = f"/api/admin/cuentas/{cuenta}/suspension"
    assert [f["username"] for f in admin.get(ranking).json()] == ["grace"]
    assert con(sesion_admin).put(ruta, json={"suspendida": True}).status_code == 204
    assert admin.get(ranking).json() == []
    assert admin.get("/api/perfiles/grace").status_code == 404
    assert con(sesion_grace).get("/api/users/me").status_code == 401
    entrar = admin.post("/api/users/login", json=entrada)
    assert (entrar.status_code, entrar.json()["detail"]) == (403, "cuenta_suspendida")
    # Con la contraseña equivocada no se revela que está suspendida
    mala = admin.post("/api/users/login", json={**entrada, "password": "otra-clave"})
    assert mala.json()["detail"] == "credenciales_invalidas"
    assert con(sesion_admin).put(ruta, json={"suspendida": False}).status_code == 204
    assert [f["username"] for f in admin.get(ranking).json()] == ["grace"]
    assert admin.post("/api/users/login", json=entrada).status_code == 200


def test_borrar_pide_el_nombre_y_se_lleva_las_partidas(admin):
    cuenta = crear("grace", 1)
    ruta = f"/api/admin/cuentas/{cuenta}/borrar"
    assert admin.post(ruta, json={"username": "Grace"}).status_code == 400
    assert admin.post(ruta, json={"username": "grace"}).status_code == 204
    assert admin.post(ruta, json={"username": "grace"}).status_code == 404
    with SessionLocal() as db:
        assert db.query(Partida).count() == 0


def test_no_toca_cuentas_de_administracion(admin):
    otra = crear("otra", is_superuser=True)
    propia = admin.get("/api/users/me").json()["id"]
    for cuenta, nombre in ((otra, "otra"), (propia, "ada")):
        ruta = f"/api/admin/cuentas/{cuenta}"
        assert admin.put(f"{ruta}/suspension", json={"suspendida": True}).status_code == 409
        assert admin.post(f"{ruta}/borrar", json={"username": nombre}).status_code == 409


def test_da_permiso_a_una_cuenta_que_ya_existe(cliente, usuario, monkeypatch):
    monkeypatch.setenv("ADMIN_EMAIL", usuario["email"].upper())
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    create_admin_user.main()
    with SessionLocal() as db:
        assert db.query(User).one().is_superuser
