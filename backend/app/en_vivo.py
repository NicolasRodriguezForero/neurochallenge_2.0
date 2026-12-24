"""Salas y duelos en vivo. Todo vive en memoria: exige una sola instancia del backend."""

import asyncio
import contextlib
import random
import secrets
import time
from dataclasses import dataclass, field

from fastapi import WebSocket

from app.catalogo import JUEGOS, puntos

LETRAS = "BCDFGHJKLMNPQRSTVWXZ"  # sin vocales: ningún código forma una palabra
CUPO = {"sala": 8, "duelo": 2}
RONDAS = {"sala": 5, "duelo": 5}
VICTORIAS_DUELO = 3
PUNTOS_POR_PUESTO = [10, 8, 6, 5, 4, 3, 2, 1]
MAXIMO_SALAS = 300
VIDA_VACIA = 120

# Segundos de cada fase. Las pruebas los acortan.
TIEMPOS = {"cuenta": 5.0, "juego": 90.0, "posiciones": 7.0}


class ErrorDeSala(Exception):
    pass


@dataclass
class Jugador:
    id: str
    clave: str
    nombre: str
    ws: WebSocket | None = None
    puntos: int = 0
    valor: int | None = None
    termino: bool = False


@dataclass
class Sala:
    codigo: str
    tipo: str
    jugadores: list[Jugador] = field(default_factory=list)
    pantallas: list[WebSocket] = field(default_factory=list)
    fase: str = "espera"
    ronda: int = 0
    juego: str | None = None
    semilla: str = ""
    limite: float = 0
    inicio: float = 0
    vacia_desde: float = field(default_factory=time.monotonic)
    tarea: asyncio.Task | None = None
    todos: asyncio.Event = field(default_factory=asyncio.Event)

    # --- Conexión ---

    async def entrar(self, ws: WebSocket, datos: dict) -> Jugador | None:
        if datos.get("pantalla"):
            if len(self.pantallas) >= 3:
                raise ErrorDeSala("sala_llena")
            self.pantallas.append(ws)
            await self.avisar()
            return None
        jugador = next((j for j in self.jugadores if j.clave == datos.get("clave")), None)
        if jugador:  # vuelve tras perder la conexión
            anterior, jugador.ws = jugador.ws, ws
            if anterior and anterior is not ws:
                with contextlib.suppress(Exception):
                    await anterior.close()
        else:
            if self.fase not in ("espera", "final"):
                raise ErrorDeSala("partida_en_curso")
            if len(self.jugadores) >= CUPO[self.tipo]:
                raise ErrorDeSala("sala_llena")
            nombre = " ".join(str(datos.get("nombre", "")).split())[:16] or "Jugador"
            jugador = Jugador(secrets.token_hex(4), secrets.token_urlsafe(16), nombre, ws)
            self.jugadores.append(jugador)
        await ws.send_json({"t": "bienvenida", "id": jugador.id, "clave": jugador.clave})
        await self.avisar()
        return jugador

    async def desconectar(self, ws: WebSocket, jugador: Jugador | None) -> None:
        if ws in self.pantallas:
            self.pantallas.remove(ws)
        if jugador and jugador.ws is ws:
            jugador.ws = None
            if self.fase in ("espera", "final"):
                self.jugadores = [j for j in self.jugadores if j is not jugador]
            self.revisar_todos()
            await self.avisar()
        if not self.conectados():
            self.vacia_desde = time.monotonic()

    def conectados(self) -> list[Jugador]:
        return [j for j in self.jugadores if j.ws]

    def anfitrion(self) -> Jugador | None:
        return next(iter(self.conectados()), None)

    # --- Mensajes ---

    async def recibir(self, jugador: Jugador | None, mensaje: dict) -> None:
        if not jugador:  # las pantallas solo miran
            return
        tipo = mensaje.get("t")
        if tipo == "empezar" and self.fase in ("espera", "final") and jugador is self.anfitrion():
            if len(self.conectados()) >= 2:
                self.tarea = asyncio.create_task(self.partida())
        elif tipo == "valor" and self.fase == "jugando" and not jugador.termino:
            jugador.valor = self.valor_valido(mensaje.get("valor"))
            jugador.termino = True
            self.revisar_todos()
            await self.avisar()

    def valor_valido(self, valor) -> int | None:
        if not isinstance(valor, int) or isinstance(valor, bool):
            return None
        reglas = JUEGOS[self.juego]
        minimo, maximo = reglas["limites"]
        a_tiempo = (time.monotonic() - self.inicio) * 1000 >= reglas["duracionMinima"]
        return valor if a_tiempo and minimo <= valor <= maximo else None

    def revisar_todos(self) -> None:
        conectados = self.conectados()
        if self.fase == "jugando" and all(j.termino for j in conectados):
            self.todos.set()

    # --- Partida ---

    async def partida(self) -> None:
        self.jugadores = self.conectados()
        for j in self.jugadores:
            j.puntos = 0
        disponibles = [s for s, j in JUEGOS.items() if j["sala"]]
        juegos = random.sample(disponibles, min(RONDAS[self.tipo], len(disponibles)))
        for self.ronda, self.juego in enumerate(juegos, 1):
            self.semilla = secrets.token_hex(8)
            for j in self.jugadores:
                j.valor, j.termino = None, False
            await self.pasar_a("cuenta")
            await asyncio.sleep(TIEMPOS["cuenta"])
            self.todos.clear()
            self.inicio = time.monotonic()
            await self.pasar_a("jugando", TIEMPOS["juego"])
            self.revisar_todos()
            with contextlib.suppress(TimeoutError, asyncio.TimeoutError):
                await asyncio.wait_for(self.todos.wait(), TIEMPOS["juego"])
            self.repartir()
            await self.pasar_a("posiciones")
            await asyncio.sleep(TIEMPOS["posiciones"])
            if len(self.conectados()) < 2:
                break
            if self.tipo == "duelo" and max(j.puntos for j in self.jugadores) >= VICTORIAS_DUELO:
                break
        self.jugadores = self.conectados()
        await self.pasar_a("final")
        if not self.jugadores:
            self.vacia_desde = time.monotonic()

    def repartir(self) -> None:
        """Suma según el puesto. Quien empata recibe lo mismo; quien no terminó, nada."""
        menor = JUEGOS[self.juego]["menorEsMejor"]
        valores = [j.valor for j in self.jugadores if j.valor is not None]
        for j in self.jugadores:
            if j.valor is None:
                continue
            puesto = sum(v < j.valor if menor else v > j.valor for v in valores)
            if self.tipo == "duelo":
                empate = valores.count(j.valor) > 1
                j.puntos += int(puesto == 0 and not empate)
            else:
                j.puntos += PUNTOS_POR_PUESTO[puesto]

    async def pasar_a(self, fase: str, segundos: float | None = None) -> None:
        self.fase = fase
        self.limite = time.monotonic() + (segundos or TIEMPOS.get(fase, 0))
        await self.avisar()

    def estado(self) -> dict:
        anfitrion = self.anfitrion()
        a_la_vista = self.fase in ("posiciones", "final")
        return {
            "t": "estado", "codigo": self.codigo, "tipo": self.tipo, "fase": self.fase,
            "ronda": self.ronda, "rondas": RONDAS[self.tipo], "juego": self.juego,
            "semilla": self.semilla if self.fase == "jugando" else "",
            "falta": max(0, round((self.limite - time.monotonic()) * 1000)),
            "jugadores": [
                {
                    "id": j.id, "nombre": j.nombre, "puntos": j.puntos, "termino": j.termino,
                    "conectado": bool(j.ws), "anfitrion": j is anfitrion,
                    "valor": j.valor if a_la_vista else None,
                    "marca": puntos(self.juego, j.valor) if a_la_vista and j.valor is not None else None,
                }
                for j in self.jugadores
            ],
        }

    async def avisar(self) -> None:
        estado = self.estado()
        destinos = [j.ws for j in self.jugadores if j.ws] + self.pantallas

        async def enviar(ws: WebSocket) -> None:
            # Una conexión lenta o rota no puede frenar a las demás
            with contextlib.suppress(Exception):
                await asyncio.wait_for(ws.send_json(estado), 3)

        await asyncio.gather(*(enviar(ws) for ws in destinos))


_salas: dict[str, Sala] = {}


def limpiar() -> None:
    ahora = time.monotonic()
    for codigo, sala in list(_salas.items()):
        if not sala.conectados() and ahora - sala.vacia_desde > VIDA_VACIA:
            if sala.tarea:
                sala.tarea.cancel()
            del _salas[codigo]


def abrir(tipo: str) -> Sala:
    limpiar()
    if len(_salas) >= MAXIMO_SALAS:
        raise ErrorDeSala("sin_cupo")
    while (codigo := "".join(secrets.choice(LETRAS) for _ in range(4))) in _salas:
        pass
    _salas[codigo] = Sala(codigo, tipo)
    return _salas[codigo]


def buscar(codigo: str) -> Sala | None:
    limpiar()
    return _salas.get(codigo.upper())
