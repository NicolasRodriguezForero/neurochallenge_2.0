# Despliegue

Dónde está publicado el sitio y cómo subir la versión nueva.

Actualizado: 2026-12-24. **La web nueva aún no se ha publicado.** La API y la base ya funcionan, sin acceso público.

## Qué hay hoy

Revisado el 2026-12-24 en Railway, proyecto `Neurochallenge`, entorno `production`.

| Pieza | Estado |
| --- | --- |
| Servicio `frontend` | Activo. Rama `main`, carpeta `/frontend`, `Dockerfile.production`. Se duerme sin visitas |
| Servicio `api` | Activo. Rama `mejoras/organizar-proyecto`, carpeta `/backend`, `Dockerfile.production`. Sin dominio público |
| Servicio `Postgres` | Activo. PostgreSQL 18, con volumen y sin acceso público |
| Buckets | No hay ni hacen falta: el sitio no guarda archivos. La huella se dibuja en el navegador |
| Dominio `neuro-challenge.online` | Cloudflare delante, apunta a `frontend`, puerto 80 |

`frontend` sigue la rama `main`: **unir una PR a `main` publica la web**. `api` sigue su propia rama: subir cambios a ella la vuelve a publicar.

## Cómo se conecta

```mermaid
flowchart LR
    V[Visitante] --> C[Cloudflare]
    C --> F[frontend]
    F -->|red interna| A[api]
    A --> P[(Postgres)]
```

## Lo que falta

Hecho el 2026-12-24: rama subida, base creada, API creada y probada desde dentro (registro, sesión, partida y borrar la cuenta).

1. **Definir `API_URL`** en `frontend`: `http://api.railway.internal:8000`. La web vieja la ignora.
2. **Unir la PR a `main`.** Railway publica la web nueva.
3. **Pasar `api` a la rama `main`** y revisar la lista del final.
4. **Copias de la base:** no están configuradas. Decidirlo antes de anunciar el sitio.

### Variables de `api`

| Variable | Valor |
| --- | --- |
| Carpeta raíz | `/backend` |
| `RAILWAY_DOCKERFILE_PATH` | `Dockerfile.production` |
| `ENVIRONMENT` | `production` |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `SECRET_KEY` | propia: `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `PUBLIC_URL` | `https://neuro-challenge.online` |
| `CONFIAR_PROXY` | `1`. Supone que solo la web le habla: con la API abierta, cualquiera podría falsear su dirección |
| `PORT` | `8000` |
| `RESEND_API_KEY`, `CORREO_REMITENTE` | para recuperar contraseñas |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | opcional |

Al arrancar aplica las migraciones.

## Revisar

1. `https://neuro-challenge.online/api/salud` responde `{"estado":"bien"}`.
2. Crear una cuenta, salir y volver a entrar.
3. Pedir una contraseña nueva y abrir el enlace del correo.
4. Abrir una sala desde dos teléfonos con redes distintas.
5. Compartir un reto por WhatsApp y ver la vista previa.

## Volver atrás

En Railway, volver a publicar el despliegue anterior de la web. La versión de marzo de 2026 no usa la API, así que las cuentas quedan intactas mientras tanto.

## Primera cuenta de administración

Con ella se apagan juegos o modos sin desplegar (`PUT /api/config/apagados`).

```sh
ADMIN_EMAIL=... ADMIN_PASSWORD=... python -m app.db.create_admin_user
```
