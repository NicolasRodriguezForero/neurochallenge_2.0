from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid

from app.db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, index=True, default=uuid.uuid4)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_superuser = Column(Boolean, default=False)
    # Sube al cambiar la contraseña: invalida las sesiones abiertas
    sesion_version = Column(Integer, nullable=False, default=0, server_default="0")
    google_id = Column(String(64), unique=True, nullable=True)
    correo_verificado = Column(Boolean, nullable=False, default=False, server_default="false")
    # Cuándo la suspendió administración. Vacío: la cuenta funciona
    suspendida = Column(DateTime(timezone=True), nullable=True)
    perfil_publico = Column(Boolean, nullable=False, default=False, server_default="false")
