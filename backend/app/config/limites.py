"""Límite de intentos en memoria. Sirve mientras haya una sola instancia."""

import time
from collections import deque

from fastapi import HTTPException, Request

from app.config.environment import CONFIAR_PROXY

_registros: dict[str, deque[float]] = {}


def ip_de(request: Request) -> str:
    if CONFIAR_PROXY and (ip := request.headers.get("x-real-ip")):
        return ip
    return request.client.host if request.client else "desconocida"


def limitar(clave: str, maximo: int, segundos: int) -> None:
    """Responde 429 si la clave superó el máximo de usos en la ventana."""
    ahora = time.monotonic()
    if len(_registros) > 20_000:
        for vieja in [k for k, v in _registros.items() if not v or ahora - v[-1] > 3600]:
            del _registros[vieja]
    usos = _registros.setdefault(clave, deque())
    while usos and ahora - usos[0] > segundos:
        usos.popleft()
    if len(usos) >= maximo:
        espera = int(segundos - (ahora - usos[0])) + 1
        raise HTTPException(429, "demasiados_intentos", headers={"Retry-After": str(espera)})
    usos.append(ahora)


def reiniciar() -> None:
    _registros.clear()
