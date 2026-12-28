"""Rankings, perfiles públicos, personas seguidas, configuración y conteos."""

from datetime import date, datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert

from app.api.dependencies.deps import AdminDep, CurrentUserDep, UsuarioOpcionalDep
from app.api.dependencies.session import SessionDep
from app.catalogo import JUEGOS, MODOS, lunes_de, reto_de_la_semana
from app.config.environment import GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
from app.config.limites import ip_de, limitar
from app.models import Ajuste, Conteo, Partida, Seguido, User
from app.schemas.partida import Entrada, Puesto

router = APIRouter()


def armar_ranking(db, consulta, valor, ascendente: bool, usuario: User | None, conocidos: bool):
    if conocidos:
        if not usuario:
            raise HTTPException(401, "sin_sesion")
        ids = [f.seguido_id for f in db.query(Seguido).filter(Seguido.user_id == usuario.id)]
        consulta = consulta.filter(User.id.in_([*ids, usuario.id]))
    filas = (
        consulta.group_by(User.id, User.username)
        .order_by(valor.asc() if ascendente else valor.desc(), func.min(Partida.creada))
        .limit(50).all()
    )
    return [
        Puesto(puesto=i, username=f.username, valor=f.valor, yo=bool(usuario and f.id == usuario.id))
        for i, f in enumerate(filas, 1)
    ]


def base(db, valor, entrada: str):
    return (
        db.query(User.id, User.username, valor.label("valor"))
        .join(Partida, Partida.user_id == User.id)
        .filter(Partida.verificada, Partida.entrada == entrada, User.suspendida.is_(None))
    )


@router.get("/rankings/diaria", response_model=list[Puesto])
def ranking_diario(
    fecha: date, entrada: Entrada, db: SessionDep, usuario: UsuarioOpcionalDep, conocidos: bool = False
):
    total = func.round(func.sum(Partida.puntos) / 3.0)
    consulta = base(db, total, entrada).filter(Partida.modo == "diaria", Partida.fecha == fecha)
    return armar_ranking(db, consulta, total, False, usuario, conocidos)


@router.get("/rankings/semana", response_model=list[Puesto])
def ranking_semanal(
    fecha: date, entrada: Entrada, db: SessionDep, usuario: UsuarioOpcionalDep, conocidos: bool = False
):
    lunes = lunes_de(fecha)
    menor = JUEGOS[reto_de_la_semana(lunes)[0]]["menorEsMejor"]
    marca = func.min(Partida.valor) if menor else func.max(Partida.valor)
    consulta = base(db, marca, entrada).filter(Partida.modo == "semana", Partida.fecha == lunes)
    return armar_ranking(db, consulta, marca, menor, usuario, conocidos)


@router.get("/rankings/juego/{juego}", response_model=list[Puesto])
def ranking_de_juego(
    juego: str, entrada: Entrada, db: SessionDep, usuario: UsuarioOpcionalDep, conocidos: bool = False
):
    if juego not in JUEGOS:
        raise HTTPException(404, "juego_no_existe")
    menor = JUEGOS[juego]["menorEsMejor"]
    marca = func.min(Partida.valor) if menor else func.max(Partida.valor)
    # Un reto repite una semilla ya vista y la semana cambia las reglas: no compiten aquí
    consulta = base(db, marca, entrada).filter(
        Partida.juego == juego, Partida.modo.in_(("practica", "diaria", "rafaga"))
    )
    return armar_ranking(db, consulta, marca, menor, usuario, conocidos)


@router.get("/perfiles/{username}")
def perfil(username: str, db: SessionDep, usuario: UsuarioOpcionalDep):
    dueno = db.query(User).filter(func.lower(User.username) == username.lower()).first()
    if not dueno or dueno.suspendida or not (dueno.perfil_publico or (usuario and usuario.id == dueno.id)):
        raise HTTPException(404, "perfil_no_existe")
    filas = (
        db.query(Partida.juego, func.min(Partida.valor), func.max(Partida.valor), func.count())
        .filter(Partida.user_id == dueno.id, Partida.modo != "semana")
        .group_by(Partida.juego).all()
    )
    dias = (
        db.query(func.count(func.distinct(Partida.fecha)))
        .filter(Partida.user_id == dueno.id, Partida.modo == "diaria").scalar()
    )
    siguiendo = bool(usuario and db.get(Seguido, (usuario.id, dueno.id)))
    return {
        "username": dueno.username, "desde": dueno.created_at.date(), "rondas": dias,
        "siguiendo": siguiendo, "propio": bool(usuario and usuario.id == dueno.id),
        "juegos": [
            {"juego": j, "mejor": menor if JUEGOS[j]["menorEsMejor"] else mayor, "partidas": n}
            for j, menor, mayor, n in filas if j in JUEGOS
        ],
    }


@router.get("/seguidos", response_model=list[str])
def mis_seguidos(db: SessionDep, usuario: CurrentUserDep):
    return [
        nombre for (nombre,) in db.query(User.username).join(Seguido, Seguido.seguido_id == User.id)
        .filter(Seguido.user_id == usuario.id, User.suspendida.is_(None)).order_by(User.username)
    ]


@router.put("/seguidos/{username}", status_code=204)
def seguir(username: str, db: SessionDep, usuario: CurrentUserDep):
    limitar(f"seguir:{usuario.id}", 60, 3600)
    otra = db.query(User).filter(func.lower(User.username) == username.lower()).first()
    # Solo se puede seguir a quien tiene el perfil público
    if not otra or otra.id == usuario.id or otra.suspendida or not otra.perfil_publico:
        raise HTTPException(404, "perfil_no_existe")
    db.execute(
        insert(Seguido).values(user_id=usuario.id, seguido_id=otra.id).on_conflict_do_nothing()
    )
    db.commit()


@router.delete("/seguidos/{username}", status_code=204)
def dejar_de_seguir(username: str, db: SessionDep, usuario: CurrentUserDep):
    otra = db.query(User).filter(func.lower(User.username) == username.lower()).first()
    if otra:
        db.query(Seguido).filter(
            Seguido.user_id == usuario.id, Seguido.seguido_id == otra.id
        ).delete()
        db.commit()


class Apagados(BaseModel):
    apagados: list[str] = Field(max_length=60)


@router.get("/config")
def configuracion(db: SessionDep):
    ajuste = db.get(Ajuste, "apagados")
    return {
        "google": bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET),
        "apagados": ajuste.valor if ajuste else [],
    }


@router.put("/config/apagados", status_code=204)
def cambiar_apagados(datos: Apagados, db: SessionDep, _: AdminDep):
    """Apaga o enciende juegos y modos sin desplegar."""
    desconocidos = set(datos.apagados) - set(JUEGOS) - set(MODOS) - {"sala"}
    if desconocidos:
        raise HTTPException(422, "juego_no_existe")
    db.merge(Ajuste(clave="apagados", valor=sorted(set(datos.apagados))))
    db.commit()


class Evento(BaseModel):
    nombre: Literal["primera_partida", "regreso_dia_1", "regreso_dia_7"]


@router.post("/conteos", status_code=204)
def contar(evento: Evento, db: SessionDep, request: Request):
    limitar(f"conteos:{ip_de(request)}", 20, 3600)
    db.execute(
        insert(Conteo).values(dia=datetime.now(timezone.utc).date(), nombre=evento.nombre, cuenta=1)
        .on_conflict_do_update(
            index_elements=["dia", "nombre"], set_={"cuenta": Conteo.cuenta + 1}
        )
    )
    db.commit()


@router.get("/conteos")
def ver_conteos(db: SessionDep, _: AdminDep):
    filas = db.query(Conteo).order_by(Conteo.dia.desc()).limit(400)
    return [{"dia": f.dia, "nombre": f.nombre, "cuenta": f.cuenta} for f in filas]
