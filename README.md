# NeuroChallenge

24 juegos cortos de reflejos, memoria, atención, coordinación y estrategia, con una ronda nueva cada día.
Sitio: https://neuro-challenge.online

**Stack:** React 19, TypeScript, Vite, TanStack Router y Tailwind 4 · FastAPI, SQLAlchemy y PostgreSQL 15 · Docker.

## Estructura

```text
backend/            API (app/), migraciones (alembic/) y pruebas (tests/)
frontend/           interfaz web (src/)
copias/             copia nocturna de la base
docs/sistema/       cómo funciona hoy
docs/features/      una carpeta por feature: ficha, spec, plan y ejecución
docs/decisiones/    un ADR por decisión
docs/archivo/       documentos superados, no son fuente
```

## Levantar todo

Requisitos: Docker, Node 20 o superior y Python 3.11 o superior.

```sh
cp .env.example .env   # y cambiar SECRET_KEY
docker compose up -d --build
```

| Servicio | URL |
| --- | --- |
| Web | http://localhost |
| API (documentación interactiva) | http://localhost:8000/docs |
| Adminer | http://localhost:8080 |

Para apagarlo: `docker compose down`. Con `-v` también se borra la base, con cuentas y partidas.

Para editar el frontend con recarga en caliente, con Docker arriba (Vite reenvía `/api` a `localhost:8000`):

```sh
cd frontend
npm ci
npm run dev
```

## Pruebas

```sh
# Frontend
cd frontend
npm run lint && npm test && npm run build
```

```sh
# Backend: base desechable en el puerto 5433
docker compose --profile test up -d db-test
cd backend
python -m venv .venv
.venv/Scripts/pip install -r requirements-dev.txt   # macOS y Linux: .venv/bin/pip
.venv/Scripts/ruff check .
.venv/Scripts/python -m pytest
```

La CI corre lo mismo en cada PR.

## Más

- [Arquitectura](docs/sistema/arquitectura.md)
- [Despliegue](docs/sistema/despliegue.md)
- [Estado actual y fallos conocidos](docs/sistema/estado-actual.md)
- [Reglas para agentes](CLAUDE.md) y [flujos repetibles](skills.md)
