from typing import Literal

from fastapi import APIRouter, HTTPException, Request, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from app.config.limites import ip_de, limitar
from app.en_vivo import ErrorDeSala, abrir, buscar

router = APIRouter()


class NuevaSala(BaseModel):
    tipo: Literal["sala", "duelo"]


@router.post("")
async def crear(nueva: NuevaSala, request: Request):
    limitar(f"salas:{ip_de(request)}", 20, 3600)
    try:
        return {"codigo": abrir(nueva.tipo).codigo}
    except ErrorDeSala as error:
        raise HTTPException(503, str(error))


@router.get("/{codigo}")
async def ver(codigo: str, request: Request):
    # Son pocos códigos posibles: sin límite se podrían probar todos
    limitar(f"buscar-sala:{ip_de(request)}", 60, 600)
    sala = buscar(codigo)
    if not sala:
        raise HTTPException(404, "sala_no_existe")
    return {"codigo": sala.codigo, "tipo": sala.tipo}


@router.websocket("/{codigo}/ws")
async def conectar(ws: WebSocket, codigo: str):
    await ws.accept()
    sala = buscar(codigo)
    if not sala:
        await ws.send_json({"t": "error", "error": "sala_no_existe"})
        return await ws.close()
    jugador = None
    try:
        entrada = await ws.receive_json()
        if not isinstance(entrada, dict):
            raise ErrorDeSala("mensaje_no_valido")
        jugador = await sala.entrar(ws, entrada)
        while True:
            mensaje = await ws.receive_json()
            if isinstance(mensaje, dict):
                await sala.recibir(jugador, mensaje)
    except ErrorDeSala as error:
        await ws.send_json({"t": "error", "error": str(error)})
        await ws.close()
    except (WebSocketDisconnect, ValueError, KeyError, RuntimeError):
        pass  # conexión cerrada o mensaje que no es JSON
    finally:
        await sala.desconectar(ws, jugador)
