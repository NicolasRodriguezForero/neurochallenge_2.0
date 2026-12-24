from datetime import date, datetime, timedelta, timezone
from uuid import uuid4

import pytest

from app.api.routes import partidas
from app.catalogo import lunes_de, reto_de_la_semana, ronda_de
from app.config.security import firmar
from app.db.session import SessionLocal
from app.models import Partida, User

HOY = datetime.now(timezone.utc).date()


@pytest.fixture
def sesion(cliente, usuario):
    cliente.post("/api/users/login", json={"email": usuario["email"], "password": usuario["password"]})
    return cliente


def iniciar(cliente, juego="reaccion", modo="practica", **extra):
    return cliente.post(
        "/api/partidas", json={"juego": juego, "modo": modo, "entrada": "raton", **extra}
    )


def partida_de_hace_un_rato(juego, modo="practica", fecha=None):
    """Una partida firmada que empezó hace un minuto."""
    identificador = str(uuid4())
    datos = {"id": identificador, "juego": juego, "modo": modo, "semilla": "s", "fecha": fecha and fecha.isoformat()}
    token = firmar(datos, "partida", timedelta(hours=1))
    return {"id": identificador, "token": token}


def terminar(cliente, partida, valor):
    return cliente.post(
        f"/api/partidas/{partida['id']}/resultado",
        json={"token": partida["token"], "valor": valor, "entrada": "raton"},
    )


@pytest.fixture
def sin_espera(monkeypatch):
    """Quita la duración mínima: las pruebas no esperan lo que dura una partida."""
    reglas = {slug: {**j, "duracionMinima": 0} for slug, j in partidas.JUEGOS.items()}
    monkeypatch.setattr(partidas, "JUEGOS", reglas)


def test_rechaza_una_partida_demasiado_rapida(cliente):
    partida = iniciar(cliente, "tinta").json()
    assert terminar(cliente, partida, 10).json()["detail"] == "resultado_imposible"


def test_guarda_una_sola_vez_y_valida_el_rango(sesion, sin_espera):
    partida = iniciar(sesion).json()
    assert terminar(sesion, partida, 20).status_code == 422
    assert terminar(sesion, partida, 340).json() == {"puntos": 50, "percentil": None}
    assert terminar(sesion, partida, 200).status_code == 409
    assert [p["valor"] for p in sesion.get("/api/progreso").json()] == [340]


def test_un_token_de_sesion_no_sirve_como_partida(sesion):
    partida = {"id": str(uuid4()), "token": sesion.cookies["nc_sesion"]}
    assert terminar(sesion, partida, 300).json()["detail"] == "partida_vencida"


def test_ronda_diaria_da_la_misma_semilla_y_solo_sus_juegos(cliente):
    juego = ronda_de(HOY)[0]
    dia = HOY.isoformat()
    assert iniciar(cliente, juego, "diaria", fecha=dia).json()["semilla"] == f"{dia}:{juego}"
    assert iniciar(cliente, "triqui", "diaria", fecha=dia).status_code == 422
    assert iniciar(cliente, juego, "diaria", fecha="2020-01-01").status_code == 422


def test_ronda_diaria_solo_cuenta_el_primer_resultado(sesion, sin_espera):
    juego = ronda_de(HOY)[0]
    minimo, maximo = partidas.JUEGOS[juego]["limites"]
    medio = (minimo + maximo) // 2
    assert terminar(sesion, partida_de_hace_un_rato(juego, "diaria", HOY), medio).status_code == 200
    assert terminar(sesion, partida_de_hace_un_rato(juego, "diaria", HOY), medio).status_code == 409


def test_ranking_diario_ordena_y_separa_por_entrada(sesion):
    with SessionLocal() as db:
        ada = db.query(User).one()
        otra = User(username="grace", email="g@example.com", password="!")
        db.add(otra)
        db.flush()
        for persona, puntos in ((ada, 60), (otra, 90)):
            for juego in ronda_de(HOY):
                db.add(Partida(user_id=persona.id, juego=juego, modo="diaria", valor=1, puntos=puntos, fecha=HOY, entrada="tactil"))
        db.commit()
    ruta = f"/api/rankings/diaria?fecha={HOY}&entrada="
    filas = sesion.get(ruta + "tactil").json()
    assert [(f["username"], f["valor"], f["yo"]) for f in filas] == [("grace", 90, False), ("ada", 60, True)]
    assert sesion.get(ruta + "raton").json() == []
    assert [f["username"] for f in sesion.get(ruta + "tactil&conocidos=true").json()] == ["ada"]


def test_importar_conserva_el_progreso_pero_no_entra_al_ranking(sesion):
    fila = {"id": str(uuid4()), "juego": "reaccion", "modo": "practica", "valor": 210, "entrada": "raton", "creada": "2026-12-20T10:00:00Z"}
    for _ in range(2):  # repetir el envío no duplica
        assert sesion.post("/api/progreso/importar", json={"partidas": [fila]}).status_code == 200
    assert len(sesion.get("/api/progreso").json()) == 1
    assert sesion.get("/api/rankings/juego/reaccion?entrada=raton").json() == []


def test_reto_por_enlace_repite_la_semilla(cliente):
    partida = iniciar(cliente, "punteria").json()
    reto = cliente.post(
        "/api/retos",
        json={"token": partida["token"], "valor": 512, "nombre": "<b>Ada</b>", "entrada": "raton", "recorrido": [[10, 500, 500]]},
    ).json()
    assert cliente.get(f"/api/retos/{reto['id']}").json()["recorrido"] == [[10, 500, 500]]
    assert iniciar(cliente, "punteria", "reto", reto=reto["id"]).json()["semilla"] == partida["semilla"]
    pagina = cliente.get(f"/r/{reto['id']}").text
    assert "supera 512 ms por blanco" in pagina
    assert "<b>Ada" not in pagina


def test_ranking_semanal_usa_el_juego_de_la_semana(sesion, sin_espera):
    lunes = lunes_de(HOY)
    juego, _ = reto_de_la_semana(lunes)
    partida = iniciar(sesion, juego, "semana", fecha=HOY.isoformat()).json()
    valor = partidas.JUEGOS[juego]["limites"][1]
    assert terminar(sesion, partida, valor).status_code == 200
    filas = sesion.get(f"/api/rankings/semana?fecha={HOY}&entrada=raton").json()
    assert [f["valor"] for f in filas] == [valor]


def test_percentil_aparece_con_suficientes_jugadores(sesion, sin_espera, monkeypatch):
    monkeypatch.setattr(partidas, "MINIMO_PERCENTIL", 4)
    with SessionLocal() as db:
        for i, valor in enumerate((250, 300, 350)):
            persona = User(username=f"u{i}", email=f"u{i}@example.com", password="!")
            db.add(persona)
            db.flush()
            db.add(Partida(user_id=persona.id, juego="reaccion", modo="practica", valor=valor, puntos=0, entrada="raton"))
        db.commit()
    assert terminar(sesion, iniciar(sesion).json(), 280).json()["percentil"] == 50


def test_perfil_privado_no_se_ve_ni_se_sigue(sesion):
    with SessionLocal() as db:
        db.add(User(username="grace", email="g@example.com", password="!"))
        db.commit()
    assert sesion.get("/api/perfiles/grace").status_code == 404
    assert sesion.put("/api/seguidos/grace").status_code == 404
    with SessionLocal() as db:
        db.query(User).filter(User.username == "grace").update({"perfil_publico": True})
        db.commit()
    assert sesion.put("/api/seguidos/grace").status_code == 204
    assert sesion.get("/api/perfiles/Grace").json()["siguiendo"] is True
    assert sesion.get("/api/seguidos").json() == ["grace"]


def test_apagar_juegos_exige_ser_admin(sesion):
    ruta, datos = "/api/config/apagados", {"apagados": ["tinta"]}
    assert sesion.put(ruta, json=datos).status_code == 403
    with SessionLocal() as db:
        db.query(User).update({"is_superuser": True})
        db.commit()
    assert sesion.put(ruta, json=datos).status_code == 204
    assert sesion.get("/api/config").json()["apagados"] == ["tinta"]


def test_los_conteos_solo_suman(cliente):
    for _ in range(2):
        assert cliente.post("/api/conteos", json={"nombre": "primera_partida"}).status_code == 204
    assert cliente.post("/api/conteos", json={"nombre": "otro"}).status_code == 422
    assert cliente.get("/api/conteos").status_code == 401


def test_lunes_de_la_semana():
    assert lunes_de(date(2027, 1, 10)) == date(2027, 1, 4)
