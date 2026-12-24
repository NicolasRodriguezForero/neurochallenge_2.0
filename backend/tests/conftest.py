"""Pruebas contra un PostgreSQL desechable, nunca contra la base de desarrollo."""

import os

import pytest

URL_PRUEBAS = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql://test:test@localhost:5433/neurochallenge_test",
)
if not URL_PRUEBAS.rsplit("/", 1)[-1].endswith("_test"):
    raise RuntimeError("TEST_DATABASE_URL debe apuntar a una base terminada en _test")

# Se define antes de importar la app: el motor se crea al importar.
os.environ["DATABASE_URL"] = URL_PRUEBAS
os.environ["SECRET_KEY"] = "clave-solo-para-pruebas"

import bcrypt  # noqa: E402

# El costo real de bcrypt haría lentas las pruebas sin probar nada más
_sal = bcrypt.gensalt
bcrypt.gensalt = lambda: _sal(4)

from fastapi.testclient import TestClient  # noqa: E402

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.config import limites  # noqa: E402
from app.db.session import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def esquema():
    """Crea las tablas con las migraciones reales, no con create_all()."""
    with engine.begin() as conexion:
        conexion.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public"))
    command.upgrade(Config("alembic.ini"), "head")


@pytest.fixture
def cliente():
    with engine.begin() as conexion:
        tablas = ", ".join(tabla.name for tabla in Base.metadata.sorted_tables)
        conexion.execute(text(f"TRUNCATE {tablas} CASCADE"))
    limites.reiniciar()
    with TestClient(app) as c:
        yield c


@pytest.fixture
def usuario(cliente):
    datos = {"username": "ada", "email": "ada@example.com", "password": "secreta123"}
    respuesta = cliente.post("/api/users/register", json=datos)
    assert respuesta.status_code == 200
    cliente.cookies.clear()
    return datos
