from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Cookie, Depends, HTTPException, Response

from app.api.dependencies.session import SessionDep
from app.config.environment import EN_PRODUCCION, JWT_EXPIRATION
from app.config.security import firmar, leer_token
from app.models.user import User

COOKIE_SESION = "nc_sesion"


def abrir_sesion(respuesta: Response, usuario: User) -> None:
    """Guarda la sesión en una cookie que el JavaScript de la página no puede leer."""
    if usuario.suspendida:
        raise HTTPException(403, "cuenta_suspendida")
    vida = timedelta(minutes=JWT_EXPIRATION)
    token = firmar({"sub": str(usuario.id), "v": usuario.sesion_version}, "sesion", vida)
    respuesta.set_cookie(
        COOKIE_SESION, token, max_age=int(vida.total_seconds()),
        httponly=True, secure=EN_PRODUCCION, samesite="lax", path="/",
    )


def cerrar_sesion(respuesta: Response) -> None:
    respuesta.delete_cookie(
        COOKIE_SESION, httponly=True, secure=EN_PRODUCCION, samesite="lax", path="/"
    )


def usuario_opcional(session: SessionDep, nc_sesion: Annotated[str | None, Cookie()] = None) -> User | None:
    datos = leer_token(nc_sesion, "sesion") if nc_sesion else None
    if not datos:
        return None
    usuario = session.get(User, UUID(datos["sub"]))
    if not usuario or usuario.suspendida or usuario.sesion_version != datos["v"]:
        return None
    return usuario


UsuarioOpcionalDep = Annotated[User | None, Depends(usuario_opcional)]


def get_current_user(usuario: UsuarioOpcionalDep) -> User:
    if not usuario:
        raise HTTPException(401, "sin_sesion")
    return usuario


CurrentUserDep = Annotated[User, Depends(get_current_user)]


def solo_admin(usuario: CurrentUserDep) -> User:
    if not usuario.is_superuser:
        raise HTTPException(403, "sin_permiso")
    return usuario


AdminDep = Annotated[User, Depends(solo_admin)]
