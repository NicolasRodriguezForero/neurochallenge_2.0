import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, Response
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from app.api.dependencies.deps import CurrentUserDep, UsuarioOpcionalDep, abrir_sesion, cerrar_sesion
from app.api.dependencies.session import SessionDep
from app.config import correo
from app.config.environment import PUBLIC_URL
from app.config.limites import ip_de, limitar
from app.config.security import HASH_SENUELO, get_password_hash, verify_password
from app.models import Recuperacion, User
from app.schemas.user import (
    Ajustes, BorrarCuenta, CambiarContrasena, PedirRecuperacion, UserCreate, UserLogin, UserPublic,
)

router = APIRouter()

VIDA_RECUPERACION = timedelta(hours=1)


def buscar_por_correo(db, email: str) -> User | None:
    return db.query(User).filter(func.lower(User.email) == email.lower()).first()


def nombre_ocupado(db, nombre: str) -> bool:
    return db.query(User.id).filter(func.lower(User.username) == nombre.lower()).first() is not None


@router.post("/register", response_model=UserPublic)
def register_user(user: UserCreate, db: SessionDep, request: Request, response: Response):
    limitar(f"registro:{ip_de(request)}", 10, 3600)
    if buscar_por_correo(db, user.email):
        raise HTTPException(409, "correo_en_uso")
    if nombre_ocupado(db, user.username):
        raise HTTPException(409, "nombre_en_uso")
    nuevo = User(
        username=user.username, email=user.email, password=get_password_hash(user.password)
    )
    db.add(nuevo)
    try:
        db.commit()
    except IntegrityError:  # dos registros iguales al mismo tiempo
        db.rollback()
        raise HTTPException(409, "nombre_en_uso")
    abrir_sesion(response, nuevo)
    return nuevo


@router.post("/login", response_model=UserPublic)
def login_user(user: UserLogin, db: SessionDep, request: Request, response: Response):
    ip = ip_de(request)
    limitar(f"login:{ip}", 40, 900)
    limitar(f"login:{ip}:{user.email}", 8, 900)
    # Tope por cuenta, por si alguien cambia o falsea su dirección en cada intento
    limitar(f"login:{user.email}", 60, 3600)
    encontrado = buscar_por_correo(db, user.email)
    valida = verify_password(user.password, encontrado.password if encontrado else HASH_SENUELO)
    if not encontrado or not valida:
        raise HTTPException(400, "credenciales_invalidas")
    abrir_sesion(response, encontrado)
    return encontrado


@router.post("/logout", status_code=204)
def logout(response: Response):
    cerrar_sesion(response)


@router.get("/me", response_model=UserPublic)
def get_me(current_user: CurrentUserDep):
    return current_user


@router.get("/sesion", response_model=UserPublic | None)
def get_sesion(usuario: UsuarioOpcionalDep):
    """Como /me, pero sin error cuando no hay sesión: es lo primero que pide la web."""
    return usuario


@router.patch("/me", response_model=UserPublic)
def cambiar_ajustes(ajustes: Ajustes, db: SessionDep, usuario: CurrentUserDep):
    if ajustes.username and ajustes.username != usuario.username:
        if ajustes.username.lower() != usuario.username.lower() and nombre_ocupado(db, ajustes.username):
            raise HTTPException(409, "nombre_en_uso")
        usuario.username = ajustes.username
    if ajustes.perfil_publico is not None:
        usuario.perfil_publico = ajustes.perfil_publico
    db.commit()
    return usuario


@router.post("/me/borrar", status_code=204)
def borrar_cuenta(datos: BorrarCuenta, db: SessionDep, usuario: CurrentUserDep, response: Response):
    """Borra la cuenta y sus partidas. Pide escribir el nombre para evitar un toque accidental."""
    if datos.username != usuario.username:
        raise HTTPException(400, "nombre_no_coincide")
    db.query(User).filter(User.id == usuario.id).delete()
    db.commit()
    cerrar_sesion(response)


@router.post("/recuperar", status_code=202)
def pedir_recuperacion(
    datos: PedirRecuperacion, db: SessionDep, request: Request, tareas: BackgroundTasks
):
    """Responde igual exista o no la cuenta, para no revelar quién está registrado."""
    limitar(f"recuperar:{ip_de(request)}", 10, 3600)
    limitar(f"recuperar:{datos.email}", 3, 3600)
    usuario = buscar_por_correo(db, datos.email)
    if usuario:
        token = secrets.token_urlsafe(32)
        db.query(Recuperacion).filter(Recuperacion.user_id == usuario.id).delete()
        db.add(
            Recuperacion(
                hash=hashlib.sha256(token.encode()).hexdigest(),
                user_id=usuario.id,
                vence=datetime.now(timezone.utc) + VIDA_RECUPERACION,
            )
        )
        db.commit()
        # El token va después de #: así no llega a los registros del servidor
        texto = (
            f"Hola, {usuario.username}.\n\n"
            "Para elegir una contraseña nueva, abre este enlace. Vence en una hora y sirve una sola vez:\n\n"
            f"{PUBLIC_URL}/recuperar#{token}\n\n"
            "Si no lo pediste, ignora este correo: tu contraseña no cambia."
        )
        tareas.add_task(correo.enviar, usuario.email, "Cambia tu contraseña de NeuroChallenge", texto)
    return {"estado": "enviado"}


@router.post("/recuperar/confirmar", response_model=UserPublic)
def confirmar_recuperacion(
    datos: CambiarContrasena, db: SessionDep, request: Request, response: Response
):
    limitar(f"confirmar:{ip_de(request)}", 20, 3600)
    huella = hashlib.sha256(datos.token.encode()).hexdigest()
    fila = db.query(Recuperacion).filter(Recuperacion.hash == huella).with_for_update().first()
    if not fila or fila.vence < datetime.now(timezone.utc):
        raise HTTPException(400, "enlace_vencido")
    usuario = db.get(User, fila.user_id)
    usuario.password = get_password_hash(datos.password)
    usuario.sesion_version += 1
    usuario.correo_verificado = True  # abrió un enlace enviado a ese correo
    db.delete(fila)
    db.commit()
    abrir_sesion(response, usuario)
    return usuario
