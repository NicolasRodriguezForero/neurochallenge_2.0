"""Entrada con Google: flujo de código con PKCE. Solo se pide nombre y correo."""

import base64
import hashlib
import re
import secrets
from datetime import timedelta
from typing import Annotated
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, Cookie, HTTPException, Request
from fastapi.responses import RedirectResponse

from app.api.dependencies.deps import abrir_sesion
from app.api.dependencies.session import SessionDep
from app.api.routes.users import buscar_por_correo, nombre_ocupado
from app.config.environment import EN_PRODUCCION, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, PUBLIC_URL
from app.config.limites import ip_de, limitar
from app.config.security import SIN_CONTRASENA, firmar, leer_token
from app.models import User

router = APIRouter()
REGRESO = f"{PUBLIC_URL}/api/auth/google/regreso"
COOKIE = "nc_google"


@router.get("/inicio")
def inicio(request: Request):
    if not (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET):
        raise HTTPException(404, "google_sin_configurar")
    limitar(f"google:{ip_de(request)}", 30, 900)
    estado, verificador = secrets.token_urlsafe(24), secrets.token_urlsafe(48)
    reto = base64.urlsafe_b64encode(hashlib.sha256(verificador.encode()).digest()).rstrip(b"=")
    respuesta = RedirectResponse(
        "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
            "client_id": GOOGLE_CLIENT_ID, "redirect_uri": REGRESO, "response_type": "code",
            "scope": "openid email profile", "state": estado, "code_challenge": reto.decode(),
            "code_challenge_method": "S256",
        })
    )
    respuesta.set_cookie(
        COOKIE, firmar({"estado": estado, "verificador": verificador}, "google", timedelta(minutes=10)),
        max_age=600, httponly=True, secure=EN_PRODUCCION, samesite="lax", path="/api/auth/google",
    )
    return respuesta


def pedir_datos(codigo: str, verificador: str) -> dict:
    """Cambia el código por los datos de la persona, directamente con Google."""
    with httpx.Client(timeout=10) as cliente:
        token = cliente.post("https://oauth2.googleapis.com/token", data={
            "client_id": GOOGLE_CLIENT_ID, "client_secret": GOOGLE_CLIENT_SECRET, "code": codigo,
            "code_verifier": verificador, "grant_type": "authorization_code", "redirect_uri": REGRESO,
        }).raise_for_status().json()["access_token"]
        return cliente.get(
            "https://openidconnect.googleapis.com/v1/userinfo",
            headers={"Authorization": f"Bearer {token}"},
        ).raise_for_status().json()


def nombre_libre(db, propuesto: str) -> str:
    limpio = re.sub(r"[^\w.-]", "", propuesto)[:14]
    limpio = limpio if len(limpio) >= 3 else "jugador"
    nombre = limpio
    while nombre_ocupado(db, nombre):
        nombre = f"{limpio}{secrets.randbelow(99999)}"
    return nombre


def cuenta_de_google(db, datos: dict) -> User:
    correo = datos["email"].lower()
    usuario = db.query(User).filter(User.google_id == datos["sub"]).first()
    if usuario:
        return usuario
    usuario = buscar_por_correo(db, correo)
    if usuario:
        if not usuario.correo_verificado:
            # Alguien pudo registrar un correo ajeno: su contraseña y sus sesiones dejan de servir
            usuario.password = SIN_CONTRASENA
            usuario.sesion_version += 1
    else:
        usuario = User(
            username=nombre_libre(db, datos.get("given_name") or correo.split("@")[0]),
            email=correo, password=SIN_CONTRASENA, sesion_version=0,
        )
        db.add(usuario)
    usuario.google_id = datos["sub"]
    usuario.correo_verificado = True
    db.commit()
    return usuario


@router.get("/regreso")
def regreso(
    db: SessionDep, state: str = "", code: str = "",
    nc_google: Annotated[str | None, Cookie()] = None,
):
    fallo = RedirectResponse(f"{PUBLIC_URL}/cuenta?error=google")
    guardado = leer_token(nc_google, "google") if nc_google else None
    if not guardado or not code or not secrets.compare_digest(guardado["estado"], state):
        return fallo
    try:
        datos = pedir_datos(code, guardado["verificador"])
    except (httpx.HTTPError, KeyError):
        return fallo
    if not datos.get("email_verified"):
        return fallo
    respuesta = RedirectResponse(f"{PUBLIC_URL}/cuenta")
    usuario = cuenta_de_google(db, datos)
    if usuario.suspendida:
        return RedirectResponse(f"{PUBLIC_URL}/cuenta?error=suspendida")
    abrir_sesion(respuesta, usuario)
    respuesta.delete_cookie(COOKIE, path="/api/auth/google")
    return respuesta
