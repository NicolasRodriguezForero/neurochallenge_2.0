"""Panel de administración: cuántas cuentas hay, cómo están, y suspender o borrar.

Nunca devuelve el correo: solo el nombre de jugador, que ya es público en los rankings.
"""

import uuid
from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import and_, case, func

from app.api.dependencies.deps import AdminDep
from app.api.dependencies.session import SessionDep
from app.models import Partida, User

router = APIRouter()

POR_PAGINA = 50
# Días desde la última partida
CONSTANTE, ACTIVA, INACTIVA = 3, 10, 30

Estado = Literal["constante", "activa", "ocasional", "nueva", "inactiva", "suspendida"]


class Cuenta(BaseModel):
    id: uuid.UUID
    username: str
    creada: datetime
    ultima: datetime | None
    partidas: int
    estado: Estado
    admin: bool


class Panel(BaseModel):
    resumen: dict[str, int]
    # Cuentas creadas en los últimos 7 días
    recientes: int
    cuentas: list[Cuenta]
    hay_mas: bool


class Suspension(BaseModel):
    suspendida: bool


class Borrado(BaseModel):
    username: str


@router.get("/cuentas", response_model=Panel)
def ver_cuentas(
    db: SessionDep, _: AdminDep, estado: Estado | None = None,
    buscar: str = Query("", max_length=20), pagina: int = Query(0, ge=0),
):
    ahora = datetime.now(timezone.utc)
    hace = lambda dias: ahora - timedelta(days=dias)  # noqa: E731
    jugado = (
        db.query(
            Partida.user_id, func.max(Partida.creada).label("ultima"), func.count().label("partidas")
        )
        .filter(Partida.user_id.isnot(None)).group_by(Partida.user_id).subquery()
    )
    ultima = jugado.c.ultima
    # users.created_at guarda la hora UTC sin zona
    creada = func.timezone("UTC", User.created_at)
    situacion = case(
        (User.suspendida.isnot(None), "suspendida"),
        (ultima >= hace(CONSTANTE), "constante"),
        (ultima >= hace(ACTIVA), "activa"),
        (ultima >= hace(INACTIVA), "ocasional"),
        (and_(ultima.is_(None), creada >= hace(INACTIVA)), "nueva"),
        else_="inactiva",
    )
    cuentas = (
        db.query(
            User.id, User.username, creada.label("creada"), ultima,
            func.coalesce(jugado.c.partidas, 0).label("partidas"),
            situacion.label("estado"), func.coalesce(User.is_superuser, False).label("admin"),
        )
        .outerjoin(jugado, jugado.c.user_id == User.id).subquery()
    )
    resumen = dict(db.query(cuentas.c.estado, func.count()).group_by(cuentas.c.estado).all())
    lista = db.query(cuentas)
    if estado == "activa":  # una cuenta constante también está activa
        lista = lista.filter(cuentas.c.estado.in_(("activa", "constante")))
    elif estado:
        lista = lista.filter(cuentas.c.estado == estado)
    if buscar:
        lista = lista.filter(func.strpos(func.lower(cuentas.c.username), buscar.lower()) > 0)
    filas = (
        lista.order_by(cuentas.c.creada.desc(), cuentas.c.id)
        .offset(pagina * POR_PAGINA).limit(POR_PAGINA + 1).all()
    )
    return Panel(
        resumen=resumen,
        recientes=db.query(cuentas).filter(cuentas.c.creada >= hace(7)).count(),
        cuentas=[Cuenta(**f._mapping) for f in filas[:POR_PAGINA]],
        hay_mas=len(filas) > POR_PAGINA,
    )


def cuenta_ajena(db, cuenta_id: uuid.UUID) -> User:
    """La cuenta a cambiar. Las de administración no se tocan desde el panel."""
    cuenta = db.get(User, cuenta_id)
    if not cuenta:
        raise HTTPException(404, "cuenta_no_existe")
    if cuenta.is_superuser:
        raise HTTPException(409, "cuenta_protegida")
    return cuenta


@router.put("/cuentas/{cuenta_id}/suspension", status_code=204)
def suspender(cuenta_id: uuid.UUID, datos: Suspension, db: SessionDep, _: AdminDep):
    """Suspendida no puede entrar ni aparece en rankings. No se borra nada."""
    cuenta = cuenta_ajena(db, cuenta_id)
    cuenta.suspendida = datetime.now(timezone.utc) if datos.suspendida else None
    db.commit()


@router.post("/cuentas/{cuenta_id}/borrar", status_code=204)
def borrar(cuenta_id: uuid.UUID, datos: Borrado, db: SessionDep, _: AdminDep):
    """Borra la cuenta y sus partidas. Pide el nombre para evitar un toque accidental."""
    cuenta = cuenta_ajena(db, cuenta_id)
    if datos.username != cuenta.username:
        raise HTTPException(400, "nombre_no_coincide")
    db.query(User).filter(User.id == cuenta.id).delete()
    db.commit()
