import re
import uuid
from datetime import datetime
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, EmailStr, Field


def _nombre_valido(valor: str) -> str:
    if not re.fullmatch(r"[\w.-]{3,20}", valor):
        raise ValueError("Entre 3 y 20 letras, números, puntos o guiones")
    return valor


def _cabe_en_bcrypt(valor: str) -> str:
    # bcrypt ignora en silencio lo que pase de 72 bytes
    if len(valor.encode("utf-8")) > 72:
        raise ValueError("Máximo 72 bytes")
    return valor


Correo = Annotated[EmailStr, Field(max_length=100), AfterValidator(str.lower)]
Nombre = Annotated[str, AfterValidator(_nombre_valido)]
Contrasena = Annotated[str, Field(min_length=8), AfterValidator(_cabe_en_bcrypt)]


class UserCreate(BaseModel):
    username: Nombre
    email: Correo
    password: Contrasena


class UserLogin(BaseModel):
    email: Correo
    password: Annotated[str, AfterValidator(_cabe_en_bcrypt)]


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    username: str
    email: EmailStr
    avatar_url: str | None = None
    created_at: datetime
    is_superuser: bool
    perfil_publico: bool


class Ajustes(BaseModel):
    username: Nombre | None = None
    perfil_publico: bool | None = None


class PedirRecuperacion(BaseModel):
    email: Correo


class CambiarContrasena(BaseModel):
    token: str = Field(max_length=100)
    password: Contrasena


class BorrarCuenta(BaseModel):
    username: str
