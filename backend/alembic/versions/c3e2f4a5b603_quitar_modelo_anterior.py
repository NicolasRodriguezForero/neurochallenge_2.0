"""Quitar las tablas del modelo anterior, reemplazadas por partidas

Revision ID: c3e2f4a5b603
Revises: b2d1e3f4a502
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "c3e2f4a5b603"
down_revision: Union[str, None] = "b2d1e3f4a502"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLAS = ("results", "games", "challenges", "details")


def upgrade() -> None:
    conexion = op.get_bind()
    for tabla in TABLAS:
        # Ninguna versión llegó a escribir aquí. Si aun así hay datos, mejor detenerse
        if conexion.scalar(sa.text(f"SELECT EXISTS (SELECT 1 FROM {tabla})")):
            raise RuntimeError(f"La tabla {tabla} tiene datos: sácalos antes de migrar")
    for tabla in TABLAS:
        op.drop_table(tabla)
    op.drop_column("users", "total_score")


def downgrade() -> None:
    """Las tablas estaban vacías: para volver basta con recrear la columna."""
    op.add_column("users", sa.Column("total_score", sa.Integer(), server_default="0"))
