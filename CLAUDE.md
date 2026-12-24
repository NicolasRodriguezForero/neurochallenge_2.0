# Reglas para agentes

Antes de empezar: leer `docs/sistema/` y, si la tarea es una feature, su carpeta en `docs/features/`.

## Proyecto

- Monorepo: `backend/` (FastAPI) y `frontend/` (React con Vite). Cada app tiene sus dependencias y pruebas; no se importan archivos entre apps.
- El código del backend vive en `backend/app/`, no en `src/`: es la convención de FastAPI y los contenedores dependen de esa ruta.
- Un solo `.env` en la raíz, que leen Compose y el backend. Nunca se versiona; toda variable nueva va también en `.env.example`.
- `frontend/src/routeTree.gen.ts` es generado: no editar.
- `docs/archivo/` no es fuente. Si un documento y el código se contradicen, gana el código y se corrige el documento.

## Pruebas

- **"lanza test windows"**
  - `docker compose --env-file .env.example --profile test up -d --wait db-test`
  - en `backend/`: `.venv/Scripts/ruff check .` y `.venv/Scripts/python -m pytest -q`
  - en `frontend/`: `npm run lint`, `npm test` y `npm run build`
- **"lanza test mac"**: lo mismo con `.venv/bin/` en lugar de `.venv/Scripts/`.

Las pruebas borran y recrean tablas: solo aceptan una base cuyo nombre termine en `_test`.

## Git

- Nunca commit directo a `main`. Una rama y una PR por feature: `mejoras/<slug>`, `fix/<slug>` o `docs/<slug>`, creadas con `--no-track`.
- Commits: `Add:`, `Fix:`, `Change:`, `Remove:` o `Docs:`, con la frase en español.
- No hacer commit, push, despliegue ni borrado sin aprobación.

## Documentación

- En español, minúsculas y guiones. Solo features, decisiones y reuniones llevan fecha: `AAAA-MM-DD-slug`.
- Una feature lleva `ficha.md`, `spec.md`, `plan.md` y `ejecucion.md`. Un arreglo pequeño solo lleva su PR.
- Al cerrar una feature se actualiza `docs/sistema/` en la misma PR.
- ADR solo si la decisión es cara de revertir, toca backend y frontend o contradice lo esperable. Un ADR aceptado no se edita: se reemplaza.
- Lo superado se marca con enlace a lo que lo reemplaza, no se borra.

## Estilo

- Imitar el archivo que se edita. Comentarios, logs y textos nuevos en español.
- Textos breves, sin raya larga, sin clichés y sin cifras que no salgan de datos reales.
