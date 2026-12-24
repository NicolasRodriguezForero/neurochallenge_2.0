from dotenv import load_dotenv
import os

load_dotenv()

CLAVES_DE_EJEMPLO = {"", "default_secret_key", "cambiar-esta-clave"}

# Entorno
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
EN_PRODUCCION = ENVIRONMENT == "production"

# Base de datos. Algunos proveedores entregan "postgres://", que SQLAlchemy no acepta.
DATABASE_URL = (os.getenv("DATABASE_URL") or "").replace("postgres://", "postgresql://", 1) or None

# Sesión
SECRET_KEY = os.getenv("SECRET_KEY", "default_secret_key")
JWT_EXPIRATION = int(os.getenv("JWT_EXPIRATION", "43200"))  # minutos: 30 días

if EN_PRODUCCION and (SECRET_KEY in CLAVES_DE_EJEMPLO or len(SECRET_KEY) < 32):
    raise RuntimeError("En producción SECRET_KEY es obligatoria: propia y de 32 caracteres o más")

# Dirección pública del sitio, para los enlaces de los correos y los retos
PUBLIC_URL = os.getenv("PUBLIC_URL", "http://localhost:5173").rstrip("/")

# Orígenes que pueden llamar a la API desde otro dominio, separados por coma
CORS_ORIGINS = [
    origen.strip() for origen in (os.getenv("CORS_ORIGINS") or PUBLIC_URL).split(",") if origen.strip()
]
if EN_PRODUCCION and "*" in CORS_ORIGINS:
    raise RuntimeError("En producción CORS_ORIGINS no puede ser *")

# Solo si la API está detrás de un proxy propio que escribe X-Real-IP
CONFIAR_PROXY = os.getenv("CONFIAR_PROXY", "0") == "1"

# Correo (Resend). Sin clave, en desarrollo el enlace se escribe en la consola.
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
CORREO_REMITENTE = os.getenv("CORREO_REMITENTE", "")

# Entrada con Google. Sin estos datos, el botón no aparece.
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
