"""Partidas, retos, sesión segura y ajustes

Revision ID: b2d1e3f4a502
Revises: a1c0d2e3f401
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "b2d1e3f4a502"
down_revision: Union[str, None] = "a1c0d2e3f401"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

UUID = postgresql.UUID(as_uuid=True)
FECHA_HORA = sa.DateTime(timezone=True)


def de_usuario(nombre: str, **opciones) -> sa.Column:
    return sa.Column(nombre, UUID, sa.ForeignKey("users.id", ondelete="CASCADE"), **opciones)


def upgrade() -> None:
    op.add_column("users", sa.Column("sesion_version", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("users", sa.Column("google_id", sa.String(64)))
    op.add_column("users", sa.Column("correo_verificado", sa.Boolean(), nullable=False, server_default="false"))
    op.add_column("users", sa.Column("perfil_publico", sa.Boolean(), nullable=False, server_default="false"))
    op.create_unique_constraint("users_google_id_key", "users", ["google_id"])

    op.create_table(
        "partidas",
        sa.Column("id", UUID, primary_key=True),
        de_usuario("user_id", nullable=True),
        sa.Column("juego", sa.String(40), nullable=False),
        sa.Column("modo", sa.String(12), nullable=False),
        sa.Column("valor", sa.Integer(), nullable=False),
        sa.Column("puntos", sa.Integer(), nullable=False),
        sa.Column("fecha", sa.Date()),
        sa.Column("entrada", sa.String(10), nullable=False),
        sa.Column("verificada", sa.Boolean(), nullable=False),
        sa.Column("creada", FECHA_HORA, nullable=False),
    )
    op.create_index(
        "uq_partidas_diaria", "partidas", ["user_id", "fecha", "juego"],
        unique=True, postgresql_where=sa.text("modo = 'diaria'"),
    )
    op.create_index("ix_partidas_juego_modo", "partidas", ["juego", "modo", "fecha"])
    op.create_index("ix_partidas_usuario", "partidas", ["user_id", "creada"])

    op.create_table(
        "retos",
        sa.Column("id", sa.String(12), primary_key=True),
        sa.Column("juego", sa.String(40), nullable=False),
        sa.Column("semilla", sa.String(64), nullable=False),
        sa.Column("valor", sa.Integer(), nullable=False),
        sa.Column("nombre", sa.String(20), nullable=False),
        sa.Column("entrada", sa.String(10), nullable=False),
        sa.Column("recorrido", postgresql.JSONB()),
        sa.Column("creado", FECHA_HORA, nullable=False),
    )
    op.create_table(
        "recuperaciones",
        sa.Column("hash", sa.String(64), primary_key=True),
        de_usuario("user_id", nullable=False),
        sa.Column("vence", FECHA_HORA, nullable=False),
    )
    op.create_table(
        "seguidos",
        de_usuario("user_id", primary_key=True),
        de_usuario("seguido_id", primary_key=True),
    )
    op.create_table(
        "ajustes",
        sa.Column("clave", sa.String(40), primary_key=True),
        sa.Column("valor", postgresql.JSONB(), nullable=False),
    )
    op.create_table(
        "conteos",
        sa.Column("dia", sa.Date(), primary_key=True),
        sa.Column("nombre", sa.String(40), primary_key=True),
        sa.Column("cuenta", sa.Integer(), nullable=False),
    )


def downgrade() -> None:
    for tabla in ("conteos", "ajustes", "seguidos", "recuperaciones", "retos", "partidas"):
        op.drop_table(tabla)
    op.drop_constraint("users_google_id_key", "users", type_="unique")
    for columna in ("perfil_publico", "correo_verificado", "google_id", "sesion_version"):
        op.drop_column("users", columna)
