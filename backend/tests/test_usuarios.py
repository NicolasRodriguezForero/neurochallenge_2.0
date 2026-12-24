import re

import pytest

from app.api.routes import google
from app.api.routes.users import correo
from app.db.session import SessionLocal
from app.models import User


def iniciar_sesion(cliente, usuario, password=None):
    return cliente.post(
        "/api/users/login",
        json={"email": usuario["email"], "password": password or usuario["password"]},
    )


def test_registro_abre_sesion_y_no_devuelve_la_contrasena(cliente):
    respuesta = cliente.post(
        "/api/users/register",
        json={"username": "ada", "email": "Ada@Example.com", "password": "secreta123"},
    )
    assert respuesta.status_code == 200
    assert "password" not in respuesta.json()
    assert respuesta.json()["email"] == "ada@example.com"
    cookie = respuesta.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert cliente.get("/api/users/me").json()["username"] == "ada"


def test_registro_explica_que_esta_repetido(cliente, usuario):
    otro_nombre = cliente.post("/api/users/register", json={**usuario, "username": "otra"})
    assert (otro_nombre.status_code, otro_nombre.json()["detail"]) == (409, "correo_en_uso")
    otro_correo = cliente.post(
        "/api/users/register", json={**usuario, "username": "ADA", "email": "b@example.com"}
    )
    assert (otro_correo.status_code, otro_correo.json()["detail"]) == (409, "nombre_en_uso")


@pytest.mark.parametrize(
    "cambio", [{"username": "a"}, {"username": "con espacio"}, {"password": "corta"}, {"password": "x" * 73}]
)
def test_registro_rechaza_datos_no_validos(cliente, cambio):
    datos = {"username": "ada", "email": "ada@example.com", "password": "secreta123"}
    assert cliente.post("/api/users/register", json={**datos, **cambio}).status_code == 422


def test_login_acepta_correos_largos_y_mayusculas(cliente):
    datos = {"username": "larga", "email": "un.correo.bastante.largo@example.com", "password": "una frase larga de clave"}
    cliente.post("/api/users/register", json=datos)
    cliente.cookies.clear()
    assert iniciar_sesion(cliente, {**datos, "email": datos["email"].upper()}).status_code == 200


def test_login_rechaza_contrasena_incorrecta(cliente, usuario):
    assert iniciar_sesion(cliente, usuario, "incorrecta").status_code == 400
    assert cliente.get("/api/users/me").status_code == 401
    assert cliente.get("/api/users/sesion").json() is None


def test_login_limita_los_intentos(cliente, usuario):
    codigos = [iniciar_sesion(cliente, usuario, "incorrecta").status_code for _ in range(9)]
    assert codigos == [400] * 8 + [429]


def test_salir_cierra_la_sesion(cliente, usuario):
    iniciar_sesion(cliente, usuario)
    cliente.post("/api/users/logout")
    assert cliente.get("/api/users/me").status_code == 401


def test_recuperar_cambia_la_contrasena_una_sola_vez(cliente, usuario, monkeypatch):
    enviados = []
    monkeypatch.setattr(correo, "enviar", lambda para, asunto, texto: enviados.append((para, texto)))
    iniciar_sesion(cliente, usuario)
    sesion_vieja = cliente.cookies["nc_sesion"]

    cliente.post("/api/users/recuperar", json={"email": usuario["email"]})
    para, texto = enviados[0]
    assert para == usuario["email"]
    token = re.search(r"/recuperar#(\S+)", texto).group(1)

    cambio = {"token": token, "password": "nueva-clave-1"}
    assert cliente.post("/api/users/recuperar/confirmar", json=cambio).status_code == 200
    assert cliente.post("/api/users/recuperar/confirmar", json=cambio).status_code == 400

    cliente.cookies.clear()
    cliente.cookies.set("nc_sesion", sesion_vieja)
    assert cliente.get("/api/users/me").status_code == 401
    cliente.cookies.clear()
    assert iniciar_sesion(cliente, usuario).status_code == 400
    assert iniciar_sesion(cliente, usuario, "nueva-clave-1").status_code == 200


def test_recuperar_no_revela_si_el_correo_existe(cliente, monkeypatch):
    enviados = []
    monkeypatch.setattr(correo, "enviar", lambda *datos: enviados.append(datos))
    respuesta = cliente.post("/api/users/recuperar", json={"email": "nadie@example.com"})
    assert respuesta.status_code == 202 and enviados == []


def test_cambiar_nombre_y_borrar_cuenta(cliente, usuario):
    iniciar_sesion(cliente, usuario)
    assert cliente.patch("/api/users/me", json={"username": "ada.2"}).json()["username"] == "ada.2"
    assert cliente.post("/api/users/me/borrar", json={"username": "ada"}).status_code == 400
    assert cliente.post("/api/users/me/borrar", json={"username": "ada.2"}).status_code == 204
    assert iniciar_sesion(cliente, usuario).status_code == 400


def test_google_crea_la_cuenta_y_la_reconoce(cliente):
    datos = {"sub": "g-1", "email": "Grace@example.com", "given_name": "Grace"}
    with SessionLocal() as db:
        primera = google.cuenta_de_google(db, datos)
        assert primera.username == "Grace" and primera.correo_verificado
        assert google.cuenta_de_google(db, datos).id == primera.id


def test_google_anula_la_contrasena_de_un_correo_sin_verificar(cliente, usuario):
    """Quien registró un correo ajeno no conserva el acceso cuando llega su dueño."""
    iniciar_sesion(cliente, usuario)
    with SessionLocal() as db:
        google.cuenta_de_google(db, {"sub": "g-2", "email": usuario["email"]})
        assert db.query(User).count() == 1
    assert cliente.get("/api/users/me").status_code == 401
    assert iniciar_sesion(cliente, usuario).status_code == 400


def test_google_rechaza_un_estado_que_no_coincide(cliente):
    respuesta = cliente.get("/api/auth/google/regreso?state=x&code=y", follow_redirects=False)
    assert respuesta.headers["location"].endswith("/cuenta?error=google")
