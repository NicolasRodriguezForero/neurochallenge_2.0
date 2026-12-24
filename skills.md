# Flujos repetibles

## Agregar un juego

1. Carpeta `frontend/src/juegos/<slug>/` con `definicion.ts`, `logica.ts`, `Vista.tsx` y `Dibujo.tsx`. Aparece solo en el catálogo.
2. La lógica es pura y sale de la semilla: misma semilla, misma partida. Su prueba va en `src/juegos/logica.test.ts`.
3. Opcional: `Micro.tsx` para que entre a Ráfaga.
4. En `frontend/`, `npm test -- -u` actualiza `backend/app/juegos.json`. Revisar el diff: también cambia la ronda diaria de las fechas futuras.
5. Subir a 25 el total que espera `src/motor/catalogo.test.ts` y agregarlo a `public/sitemap.xml`.

## Cambiar las reglas de un juego

1. Editar `definicion.ts` y subir `version`.
2. `npm test -- -u` y revisar el diff de `juegos.json`.
3. Si las marcas viejas dejan de ser comparables, decidir antes qué pasa con ellas.

## Cambiar la base de datos

1. Editar los modelos en `backend/app/models/`.
2. En `backend/`: `alembic revision --autogenerate -m "descripcion"` y revisar el archivo.
3. Las pruebas crean la base con las migraciones: si falta una, fallan.

## Agregar un endpoint

1. Esquemas en `backend/app/schemas/`, ruta en `backend/app/api/routes/`.
2. Registro del router en `backend/app/api/main.py`.
3. Base de datos con `SessionDep` y usuario con `CurrentUserDep`.
4. Prueba en `backend/tests/`.

## Abrir una feature

1. Rama `mejoras/<slug>` desde `main` actualizado, con `--no-track`.
2. Carpeta `docs/features/AAAA-MM-DD-<slug>/` con ficha y spec.
3. PR en borrador, plan aprobado y luego código.
4. Cierre: `ejecucion.md`, `docs/sistema/` y los ADR que salieron.
