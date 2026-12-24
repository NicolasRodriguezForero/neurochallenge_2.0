from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.dependencies.session import SessionDep
from app.api.main import api_router
from app.api.routes.partidas import router_enlaces
from app.config.environment import CORS_ORIGINS, EN_PRODUCCION

# Las tablas las crea Alembic: alembic upgrade head
app = FastAPI(
    title="NeuroChallenge",
    docs_url=None if EN_PRODUCCION else "/docs",
    redoc_url=None,
    openapi_url=None if EN_PRODUCCION else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def read_root():
    return {"message": "Welcome to NeuroChallenge API"}


@app.get("/api/salud")
def salud(db: SessionDep):
    db.execute(text("SELECT 1"))
    return {"estado": "bien"}


app.include_router(api_router, prefix="/api")
app.include_router(router_enlaces)
