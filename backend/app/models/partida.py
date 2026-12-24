import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, Date, DateTime, ForeignKey, Index, Integer, String, text
from sqlalchemy.dialects.postgresql import JSONB, UUID

from app.db.session import Base


def ahora():
    return datetime.now(timezone.utc)


class Partida(Base):
    """Resultado de una partida. Las de quien juega sin cuenta no tienen user_id."""

    __tablename__ = "partidas"
    __table_args__ = (
        # En la ronda diaria solo cuenta el primer resultado de cada juego
        Index(
            "uq_partidas_diaria", "user_id", "fecha", "juego",
            unique=True, postgresql_where=text("modo = 'diaria'"),
        ),
        Index("ix_partidas_juego_modo", "juego", "modo", "fecha"),
        Index("ix_partidas_usuario", "user_id", "creada"),
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    juego = Column(String(40), nullable=False)
    modo = Column(String(12), nullable=False)
    valor = Column(Integer, nullable=False)
    puntos = Column(Integer, nullable=False)
    fecha = Column(Date, nullable=True)
    entrada = Column(String(10), nullable=False)
    # Falso en lo que se importa del navegador: cuenta para el progreso, no para los rankings
    verificada = Column(Boolean, nullable=False, default=True)
    creada = Column(DateTime(timezone=True), nullable=False, default=ahora)


class Reto(Base):
    """Marca compartida por enlace, con la semilla y el recorrido para el fantasma."""

    __tablename__ = "retos"

    id = Column(String(12), primary_key=True)
    juego = Column(String(40), nullable=False)
    semilla = Column(String(64), nullable=False)
    valor = Column(Integer, nullable=False)
    nombre = Column(String(20), nullable=False)
    entrada = Column(String(10), nullable=False)
    recorrido = Column(JSONB, nullable=True)
    creado = Column(DateTime(timezone=True), nullable=False, default=ahora)


class Recuperacion(Base):
    """Enlace para cambiar la contraseña. Solo se guarda el hash del token."""

    __tablename__ = "recuperaciones"

    hash = Column(String(64), primary_key=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vence = Column(DateTime(timezone=True), nullable=False)


class Seguido(Base):
    __tablename__ = "seguidos"

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    seguido_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)


class Ajuste(Base):
    """Ajustes que se cambian sin desplegar, como los juegos y modos apagados."""

    __tablename__ = "ajustes"

    clave = Column(String(40), primary_key=True)
    valor = Column(JSONB, nullable=False)


class Conteo(Base):
    """Analítica sin datos personales: solo cuántas veces pasó algo cada día."""

    __tablename__ = "conteos"

    dia = Column(Date, primary_key=True)
    nombre = Column(String(40), primary_key=True)
    cuenta = Column(Integer, nullable=False, default=0)
