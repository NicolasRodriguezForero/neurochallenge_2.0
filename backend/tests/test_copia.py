"""El aviso de la copia nocturna."""

import pytest
from sqlalchemy import text

from app.db.session import engine

# La misma instrucción que corre copias/copiar.sh, con la fecha corrida
ANOTAR = """INSERT INTO ajustes (clave, valor) VALUES ('ultima_copia', to_jsonb(now() - interval '{} hours'))
  ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor"""


def test_sin_copia_avisa(cliente):
    assert cliente.get("/api/salud/copia").status_code == 503


@pytest.mark.parametrize("horas, codigo", [(0, 200), (24, 200), (26, 503)])
def test_la_copia_vence_en_un_dia(cliente, horas, codigo):
    with engine.begin() as conexion:
        conexion.execute(text(ANOTAR.format(100)))
        conexion.execute(text(ANOTAR.format(horas)))
    assert cliente.get("/api/salud/copia").status_code == codigo
