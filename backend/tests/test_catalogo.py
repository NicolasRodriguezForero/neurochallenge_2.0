"""Los mismos valores están en frontend/src/motor/catalogo.test.ts."""

from datetime import date

from app.catalogo import crear_azar, puntos, reto_de_la_semana, ronda_de


def test_azar_ronda_y_semana_coinciden_con_la_web():
    azar = crear_azar("2027-01-04:reaccion")
    assert [int(azar() * 1e6) for _ in range(3)] == [101659, 707708, 69123]
    assert ronda_de(date(2027, 1, 4)) == ["el-distinto", "balanza", "falsa-alarma"]
    assert ronda_de(date(2027, 2, 28)) == ["punteria", "cuadricula", "reaccion"]
    assert reto_de_la_semana(date(2027, 1, 4)) == ("punteria", "oscuras")


def test_puntos_van_de_0_a_100():
    assert [puntos("reaccion", v) for v in (500, 340, 90)] == [0, 50, 100]
