"""Esquema base: lo que antes creaba create_all()

La migración inicial estaba vacía. Esta crea las tablas que falten, así sirve igual
en una base nueva y en una que ya las tenía.

Revision ID: a1c0d2e3f401
Revises: 4ab70e556d5a
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "a1c0d2e3f401"
down_revision: Union[str, None] = "4ab70e556d5a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

UUID = postgresql.UUID(as_uuid=True)


def upgrade() -> None:
    existentes = set(sa.inspect(op.get_bind()).get_table_names())

    if "users" not in existentes:
        op.create_table(
            "users",
            sa.Column("id", UUID, primary_key=True),
            sa.Column("username", sa.String(50), nullable=False),
            sa.Column("email", sa.String(100), nullable=False),
            sa.Column("password", sa.String(), nullable=False),
            sa.Column("avatar_url", sa.String()),
            sa.Column("created_at", sa.DateTime()),
            sa.Column("is_superuser", sa.Boolean()),
            sa.Column("total_score", sa.Integer()),
        )
        op.create_index("ix_users_id", "users", ["id"])
        op.create_index("ix_users_username", "users", ["username"], unique=True)
        op.create_index("ix_users_email", "users", ["email"], unique=True)
    if "challenges" not in existentes:
        op.create_table(
            "challenges",
            sa.Column("id", UUID, primary_key=True),
            sa.Column("name", sa.String(100), nullable=False),
            sa.Column("description", sa.Text()),
            sa.Column("category", sa.String(50), nullable=False),
            sa.Column("level", sa.Integer()),
            sa.Column("is_active", sa.Boolean()),
            sa.Column("link", sa.String(255), nullable=False),
        )
        op.create_index("ix_challenges_id", "challenges", ["id"])
    if "details" not in existentes:
        op.create_table(
            "details",
            sa.Column("id", UUID, primary_key=True),
            sa.Column("name", sa.String()),
            sa.Column("description", sa.String()),
        )
        op.create_index("ix_details_id", "details", ["id"])
        op.create_index("ix_details_name", "details", ["name"])
    if "games" not in existentes:
        op.create_table(
            "games",
            sa.Column("id", UUID, primary_key=True),
            sa.Column("user_id", UUID, sa.ForeignKey("users.id"), nullable=False),
            sa.Column("challenge_id", UUID, sa.ForeignKey("challenges.id"), nullable=False),
        )
        op.create_index("ix_games_id", "games", ["id"])
    if "results" not in existentes:
        op.create_table(
            "results",
            sa.Column("id", UUID, primary_key=True),
            sa.Column("game_id", UUID, sa.ForeignKey("games.id"), nullable=False),
            sa.Column("score", sa.Integer(), nullable=False),
            sa.Column("date", sa.DateTime()),
            sa.Column("time", sa.Integer()),
        )
        op.create_index("ix_results_id", "results", ["id"])


def downgrade() -> None:
    """No borra nada: en una base anterior estas tablas ya existían, con datos."""
