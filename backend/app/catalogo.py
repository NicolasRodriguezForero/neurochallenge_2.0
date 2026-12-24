"""Reglas de los juegos que el servidor necesita para validar y puntuar.

juegos.json lo genera la prueba `catalogo.test.ts` del frontend a partir de cada
`definicion.ts`. No se edita a mano: `npm test -- -u` en frontend/ lo actualiza.
"""

import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

JUEGOS: dict[str, dict] = json.loads((Path(__file__).parent / "juegos.json").read_text("utf-8"))
MODOS = ("practica", "diaria", "semana", "rafaga", "reto")
M32 = 0xFFFFFFFF


def crear_azar(semilla: str):
    """Mismo generador que frontend/src/motor/azar.ts: misma semilla, mismos números."""
    h = 2166136261
    for letra in semilla:
        h = ((h ^ ord(letra)) * 16777619) & M32

    def siguiente() -> float:
        nonlocal h
        h = (h + 0x6D2B79F5) & M32
        t = ((h ^ (h >> 15)) * (1 | h)) & M32
        t = (t ^ ((t + (((t ^ (t >> 7)) * (61 | t)) & M32)) & M32)) & M32
        return ((t ^ (t >> 14)) & M32) / 4294967296

    return siguiente


def elegir(azar, lista: list):
    return lista[int(azar() * len(lista))]


def ronda_de(fecha: date) -> list[str]:
    """Tres juegos de familias distintas, iguales para todos en la fecha."""
    azar = crear_azar(f"diaria:{fecha.isoformat()}")
    familias: dict[str, list[str]] = {}
    for slug in sorted(s for s, j in JUEGOS.items() if j["diaria"]):
        familias.setdefault(JUEGOS[slug]["familia"], []).append(slug)
    libres = sorted(familias)
    ronda = []
    for _ in range(3):
        familia = elegir(azar, libres)
        libres.remove(familia)
        ronda.append(elegir(azar, familias[familia]))
    return ronda


def lunes_de(fecha: date) -> date:
    return fecha - timedelta(days=fecha.weekday())


def reto_de_la_semana(lunes: date) -> tuple[str, str]:
    pares = sorted(f"{slug}/{v}" for slug, j in JUEGOS.items() for v in j["variantes"])
    slug, variante = elegir(crear_azar(f"semana:{lunes.isoformat()}"), pares).split("/")
    return slug, variante


def puntos(slug: str, valor: int) -> int:
    peor, mejor = JUEGOS[slug]["escala"]
    # Redondeo como Math.round, para que la web y el servidor muestren lo mismo
    return int(max(0.0, min(1.0, (valor - peor) / (mejor - peor))) * 100 + 0.5)


def fecha_posible(fecha: date) -> bool:
    """La fecha local del jugador puede ir hasta 14 horas adelante o 12 atrás de UTC."""
    ahora = datetime.now(timezone.utc)
    return (ahora - timedelta(hours=12)).date() <= fecha <= (ahora + timedelta(hours=14)).date()
