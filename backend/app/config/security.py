from datetime import datetime, timedelta, timezone

import bcrypt
from jose import JWTError, jwt

from app.config.environment import SECRET_KEY

ALGORITMO = "HS256"
# Se compara contra este hash cuando el correo no existe, para responder en el mismo tiempo
HASH_SENUELO = bcrypt.hashpw(b"nadie", bcrypt.gensalt()).decode()
SIN_CONTRASENA = "!"


def firmar(datos: dict, tipo: str, vida: timedelta) -> str:
    """Firma un token. El tipo evita usar un token de partida como sesión."""
    ahora = datetime.now(timezone.utc)
    return jwt.encode(
        {**datos, "tipo": tipo, "iat": ahora, "exp": ahora + vida}, SECRET_KEY, algorithm=ALGORITMO
    )


def leer_token(token: str, tipo: str) -> dict | None:
    """Devuelve los datos del token, o None si no es válido, venció o es de otro tipo."""
    try:
        datos = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITMO])
    except JWTError:
        return None
    return datos if datos.get("tipo") == tipo else None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    if hashed_password == SIN_CONTRASENA:
        return False
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))


def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
