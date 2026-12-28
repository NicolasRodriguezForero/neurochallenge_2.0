from fastapi import APIRouter

from app.api.routes import admin, google, partidas, salas, social, users


api_router = APIRouter()

api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(google.router, prefix="/auth/google", tags=["users"])
api_router.include_router(partidas.router, tags=["partidas"])
api_router.include_router(social.router, tags=["social"])
api_router.include_router(salas.router, prefix="/salas", tags=["salas"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])
