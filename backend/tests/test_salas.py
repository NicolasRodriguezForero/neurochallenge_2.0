import pytest

from app import en_vivo


@pytest.fixture(autouse=True)
def fases_cortas(monkeypatch):
    monkeypatch.setattr(en_vivo, "TIEMPOS", {"cuenta": 0.05, "juego": 2.0, "posiciones": 0.05})
    reglas = {s: {**j, "duracionMinima": 0} for s, j in en_vivo.JUEGOS.items()}
    monkeypatch.setattr(en_vivo, "JUEGOS", reglas)
    en_vivo._salas.clear()


def hasta(ws, fase, ronda=None):
    """Lee mensajes hasta llegar a la fase, y a la ronda si se indica."""
    for _ in range(60):
        mensaje = ws.receive_json()
        if mensaje["t"] == "error":
            raise AssertionError(mensaje)
        if mensaje.get("fase") == fase and ronda in (None, mensaje["ronda"]):
            return mensaje
    raise AssertionError(f"nunca llegó a {fase}")


def entrar(ws, nombre, **extra):
    ws.send_json({"t": "entrar", "nombre": nombre, **extra})
    return ws.receive_json()


def abrir(cliente, tipo):
    codigo = cliente.post("/api/salas", json={"tipo": tipo}).json()["codigo"]
    return f"/api/salas/{codigo}/ws"


def valores(juego):
    """Un valor mejor y uno peor, válidos para el juego."""
    reglas = en_vivo.JUEGOS[juego]
    peor, mejor = reglas["escala"]
    return mejor, peor


def test_duelo_completo(cliente):
    ruta = abrir(cliente, "duelo")
    with cliente.websocket_connect(ruta) as ada, cliente.websocket_connect(ruta) as grace:
        entrar(ada, "Ada")
        entrar(grace, "Grace")
        hasta(ada, "espera")
        grace.send_json({"t": "empezar"})  # solo empieza quien abrió la sala
        ada.send_json({"t": "empezar"})
        for ronda in (1, 2, 3):
            estado = hasta(ada, "jugando", ronda)
            assert estado["semilla"] == hasta(grace, "jugando", ronda)["semilla"] != ""
            mejor, peor = valores(estado["juego"])
            ada.send_json({"t": "valor", "valor": mejor})
            grace.send_json({"t": "valor", "valor": peor})
            hasta(ada, "posiciones")
            hasta(grace, "posiciones")
        final = hasta(ada, "final")
        assert {j["nombre"]: j["puntos"] for j in final["jugadores"]} == {"Ada": 3, "Grace": 0}


def test_ocho_personas_completan_una_sala(cliente):
    ruta = abrir(cliente, "sala")
    conexiones = [cliente.websocket_connect(ruta) for _ in range(8)]
    personas = [c.__enter__() for c in conexiones]
    try:
        for i, ws in enumerate(personas):
            assert entrar(ws, f"P{i}")["t"] == "bienvenida"
        with cliente.websocket_connect(ruta) as novena:
            assert entrar(novena, "P9")["error"] == "sala_llena"
        personas[0].send_json({"t": "empezar"})
        for ronda in range(1, 6):
            semillas = set()
            for ws in personas:
                estado = hasta(ws, "jugando", ronda)
                semillas.add(estado["semilla"])
                ws.send_json({"t": "valor", "valor": valores(estado["juego"])[0]})
            assert len(semillas) == 1
        finales = [hasta(ws, "final") for ws in personas]
        # Todos empataron en cada ronda y todos ven lo mismo
        assert all([j["puntos"] for j in f["jugadores"]] == [50] * 8 for f in finales)
    finally:
        for c in conexiones:
            c.__exit__(None, None, None)


def test_vuelve_tras_perder_la_conexion(cliente):
    ruta = abrir(cliente, "sala")
    with cliente.websocket_connect(ruta) as ada:
        entrar(ada, "Ada")
        with cliente.websocket_connect(ruta) as grace:
            clave = entrar(grace, "Grace")["clave"]
            ada.send_json({"t": "empezar"})
            hasta(grace, "cuenta")
        with cliente.websocket_connect(ruta) as intrusa:
            assert entrar(intrusa, "Otra")["error"] == "partida_en_curso"
        with cliente.websocket_connect(ruta) as grace:
            assert entrar(grace, "", clave=clave)["clave"] == clave
            nombres = [j["nombre"] for j in hasta(grace, "jugando")["jugadores"]]
            assert nombres == ["Ada", "Grace"]


def test_no_acepta_valores_imposibles(cliente):
    ruta = abrir(cliente, "duelo")
    with cliente.websocket_connect(ruta) as ada, cliente.websocket_connect(ruta) as grace:
        entrar(ada, "Ada")
        entrar(grace, "Grace")
        ada.send_json({"t": "empezar"})
        hasta(ada, "jugando")
        ada.send_json({"t": "valor", "valor": 10**9})
        grace.send_json({"t": "valor", "valor": "mucho"})
        assert [j["puntos"] for j in hasta(ada, "posiciones")["jugadores"]] == [0, 0]


def test_codigo_desconocido(cliente):
    assert cliente.get("/api/salas/ZZZZ").status_code == 404
