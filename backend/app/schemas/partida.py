import uuid
from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.catalogo import JUEGOS


def _existe(slug: str) -> str:
    if slug not in JUEGOS:
        raise ValueError("Juego desconocido")
    return slug


Juego = Annotated[str, AfterValidator(_existe)]
Modo = Literal["practica", "diaria", "semana", "rafaga", "reto"]
Entrada = Literal["tactil", "raton", "teclado"]
# Recorrido del fantasma: [ms, x, y], con x e y de 0 a 1000
Punto = Annotated[list[Annotated[int, Field(ge=0, le=600_000)]], Field(min_length=3, max_length=3)]
Recorrido = Annotated[list[Punto], Field(max_length=600)]


class NuevaPartida(BaseModel):
    juego: Juego
    modo: Modo
    entrada: Entrada
    fecha: date | None = None
    reto: str | None = Field(None, max_length=12)


class PartidaFirmada(BaseModel):
    id: uuid.UUID
    token: str
    semilla: str


class ResultadoPartida(BaseModel):
    token: str = Field(max_length=2000)
    valor: int
    entrada: Entrada


class ResultadoGuardado(BaseModel):
    puntos: int
    percentil: int | None


class PartidaPropia(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    juego: str
    modo: str
    valor: int
    fecha: date | None
    entrada: str
    creada: datetime


class PartidaImportada(BaseModel):
    id: uuid.UUID
    juego: Juego
    modo: Modo
    valor: int
    fecha: date | None = None
    entrada: Entrada
    creada: datetime


class Importacion(BaseModel):
    partidas: Annotated[list[PartidaImportada], Field(max_length=500)]


class NuevoReto(BaseModel):
    token: str = Field(max_length=2000)
    valor: int
    nombre: str = Field(min_length=1, max_length=20)
    entrada: Entrada
    recorrido: Recorrido | None = None


class RetoPublico(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    juego: str
    semilla: str
    valor: int
    nombre: str
    entrada: str
    recorrido: list | None


class Puesto(BaseModel):
    puesto: int
    username: str
    valor: int
    yo: bool
