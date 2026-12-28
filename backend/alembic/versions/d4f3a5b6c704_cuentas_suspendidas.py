"""Cuentas suspendidas

Revision ID: d4f3a5b6c704
Revises: c3e2f4a5b603
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "d4f3a5b6c704"
down_revision: Union[str, None] = "c3e2f4a5b603"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("suspendida", sa.DateTime(timezone=True)))


def downgrade() -> None:
    op.drop_column("users", "suspendida")
