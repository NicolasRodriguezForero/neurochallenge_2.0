import secrets
import uuid
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import HTMLResponse
from html import escape
from sqlalchemy import func
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError

from app.api.dependencies.deps import CurrentUserDep, UsuarioOpcionalDep
from app.api.dependencies.session import SessionDep
from app.catalogo import JUEGOS, fecha_posible, lunes_de, puntos, reto_de_la_semana, ronda_de
from app.config.environment import PUBLIC_URL
from app.config.limites import ip_de, limitar
from app.config.security import firmar, leer_token
from app.models import Partida, Reto
from app.schemas.partida import (
    Importacion, NuevaPartida, NuevoReto, PartidaFirmada, PartidaPropia, ResultadoGuardado,
    ResultadoPartida, RetoPublico,
)

router = APIRouter()
router_enlaces = APIRouter()

VIDA_PARTIDA = timedelta(hours=2)
MINIMO_PERCENTIL = 200


def exigir_valor_posible(juego: str, valor: int) -> None:
    minimo, maximo = JUEGOS[juego]["limites"]
    if not minimo <= valor <= maximo:
        raise HTTPException(422, "resultado_imposible")


def leer_partida(token: str) -> dict:
    datos = leer_token(token, "partida")
    if not datos:
        raise HTTPException(400, "partida_vencida")
    return datos


@router.post("/partidas", response_model=PartidaFirmada)
def iniciar(nueva: NuevaPartida, db: SessionDep, request: Request):
    """Entrega la semilla y un identificador firmado. No guarda nada hasta que haya resultado."""
    limitar(f"partidas:{ip_de(request)}", 240, 600)
    semilla, fecha = secrets.token_hex(8), None
    if (nueva.modo == "rafaga") != (nueva.juego == "rafaga"):
        raise HTTPException(422, "modo_no_valido")
    if nueva.modo in ("diaria", "semana"):
        fecha = nueva.fecha
        if not fecha or not fecha_posible(fecha):
            raise HTTPException(422, "fecha_no_valida")
        if nueva.modo == "semana":
            fecha = lunes_de(fecha)
            esperados = [reto_de_la_semana(fecha)[0]]
        else:
            esperados = ronda_de(fecha)
            semilla = f"{fecha.isoformat()}:{nueva.juego}"
        if nueva.juego not in esperados:
            raise HTTPException(422, "juego_no_toca")
    elif nueva.modo == "reto":
        reto = db.get(Reto, nueva.reto or "")
        if not reto or reto.juego != nueva.juego:
            raise HTTPException(404, "reto_no_existe")
        semilla = reto.semilla
    identificador = uuid.uuid4()
    token = firmar(
        {
            "id": str(identificador), "juego": nueva.juego, "modo": nueva.modo, "semilla": semilla,
            "fecha": fecha.isoformat() if fecha else None,
        },
        "partida", VIDA_PARTIDA,
    )
    return PartidaFirmada(id=identificador, token=token, semilla=semilla)


def calcular_percentil(db, juego: str, valor: int, entrada: str) -> int | None:
    """Porcentaje de jugadores a los que supera el valor. Nada si aún hay pocos."""
    menor = JUEGOS[juego]["menorEsMejor"]
    mejor = func.min(Partida.valor) if menor else func.max(Partida.valor)
    marcas = (
        db.query(mejor.label("marca"))
        .filter(
            Partida.juego == juego, Partida.entrada == entrada, Partida.modo != "semana",
            Partida.verificada, Partida.user_id.isnot(None),
        )
        .group_by(Partida.user_id)
        .subquery()
    )
    peores = marcas.c.marca > valor if menor else marcas.c.marca < valor
    total, superados = db.query(func.count(), func.count().filter(peores)).select_from(marcas).one()
    return round(100 * superados / total) if total >= MINIMO_PERCENTIL else None


@router.post("/partidas/{partida_id}/resultado", response_model=ResultadoGuardado)
def terminar(
    partida_id: uuid.UUID, resultado: ResultadoPartida, db: SessionDep, usuario: UsuarioOpcionalDep
):
    datos = leer_partida(resultado.token)
    if datos["id"] != str(partida_id):
        raise HTTPException(400, "partida_vencida")
    juego = datos["juego"]
    exigir_valor_posible(juego, resultado.valor)
    duracion = datetime.now(timezone.utc).timestamp() - datos["iat"]
    if duracion * 1000 < JUEGOS[juego]["duracionMinima"]:
        raise HTTPException(422, "resultado_imposible")
    partida = Partida(
        id=partida_id, user_id=usuario.id if usuario else None, juego=juego, modo=datos["modo"],
        valor=resultado.valor, puntos=puntos(juego, resultado.valor), entrada=resultado.entrada,
        fecha=date.fromisoformat(datos["fecha"]) if datos["fecha"] else None,
    )
    db.add(partida)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "partida_repetida")
    return ResultadoGuardado(
        puntos=partida.puntos,
        percentil=calcular_percentil(db, juego, resultado.valor, resultado.entrada),
    )


@router.get("/progreso", response_model=list[PartidaPropia])
def mi_progreso(db: SessionDep, usuario: CurrentUserDep):
    return (
        db.query(Partida).filter(Partida.user_id == usuario.id)
        .order_by(Partida.creada.desc()).limit(2000).all()
    )


@router.post("/progreso/importar")
def importar(datos: Importacion, db: SessionDep, usuario: CurrentUserDep):
    """Pasa a la cuenta lo jugado sin ella. No entra a los rankings: no se puede verificar."""
    limitar(f"importar:{usuario.id}", 30, 3600)
    limite = datetime.now(timezone.utc) + timedelta(days=1)
    filas = []
    for p in datos.partidas:
        minimo, maximo = JUEGOS[p.juego]["limites"]
        creada = p.creada if p.creada.tzinfo else p.creada.replace(tzinfo=timezone.utc)
        if minimo <= p.valor <= maximo and creada < limite:
            filas.append({
                "id": p.id, "user_id": usuario.id, "juego": p.juego, "modo": p.modo,
                "valor": p.valor, "puntos": puntos(p.juego, p.valor), "fecha": p.fecha,
                "entrada": p.entrada, "verificada": False, "creada": creada,
            })
    if filas:
        db.execute(insert(Partida).values(filas).on_conflict_do_nothing())
        # Lo jugado sin cuenta, si el servidor lo tenía sin dueño, pasa a su cuenta
        db.query(Partida).filter(
            Partida.id.in_([f["id"] for f in filas]), Partida.user_id.is_(None),
            Partida.modo != "diaria",
        ).update({"user_id": usuario.id, "verificada": False}, synchronize_session=False)
        db.commit()
    return {"recibidas": len(filas)}


@router.post("/retos", response_model=RetoPublico)
def crear_reto(nuevo: NuevoReto, db: SessionDep, request: Request):
    limitar(f"retos:{ip_de(request)}", 30, 3600)
    datos = leer_partida(nuevo.token)
    if datos["modo"] in ("rafaga", "semana"):
        raise HTTPException(422, "modo_no_valido")
    exigir_valor_posible(datos["juego"], nuevo.valor)
    reto = Reto(
        id=secrets.token_urlsafe(6), juego=datos["juego"], semilla=datos["semilla"],
        valor=nuevo.valor, nombre=nuevo.nombre.strip() or "Alguien", entrada=nuevo.entrada,
        recorrido=nuevo.recorrido,
    )
    db.add(reto)
    db.commit()
    return reto


@router.get("/retos/{reto_id}", response_model=RetoPublico)
def ver_reto(reto_id: str, db: SessionDep):
    reto = db.get(Reto, reto_id)
    if not reto:
        raise HTTPException(404, "reto_no_existe")
    return reto


def texto_de_marca(juego: dict, valor: int) -> str:
    if juego["unidad"] == "s":
        return f"{valor / 1000:.1f} s".replace(".", ",")
    return f"{valor} {juego['unidad']}"


@router_enlaces.get("/r/{reto_id}", response_class=HTMLResponse)
def enlace_de_reto(reto_id: str, db: SessionDep):
    """Página mínima para que las redes muestren la vista previa; a las personas las lleva al reto."""
    reto = db.get(Reto, reto_id)
    destino, titulo = PUBLIC_URL + "/", "NeuroChallenge"
    if reto:
        juego = JUEGOS[reto.juego]
        destino = f"{PUBLIC_URL}/reto/{reto.id}"
        titulo = f"{juego['nombre']}: supera {texto_de_marca(juego, reto.valor)}"
    titulo, destino = escape(titulo), escape(destino)
    descripcion = escape(f"{reto.nombre} te reta. Se juega sin cuenta." if reto else "Juegos cortos para tu mente.")
    return f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><title>{titulo}</title>
<meta name="description" content="{descripcion}"><meta property="og:type" content="website">
<meta property="og:title" content="{titulo}"><meta property="og:description" content="{descripcion}">
<meta property="og:image" content="{escape(PUBLIC_URL)}/compartir.png"><meta property="og:url" content="{destino}">
<meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url={destino}">
</head><body><a href="{destino}">{titulo}</a></body></html>"""
