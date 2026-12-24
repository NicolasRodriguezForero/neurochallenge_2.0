# Despliegue

Dónde está publicado el sitio y cómo subir la versión nueva.

Actualizado: 2026-12-24. **La versión nueva aún no se ha publicado:** los pasos se probaron con las mismas imágenes en local.

## Qué hay hoy

Revisado el 2026-12-24 en Railway, proyecto `Neurochallenge`, entorno `production`.

| Pieza | Estado |
| --- | --- |
| Servicio `frontend` | Activo. Rama `main`, carpeta `/frontend`, `Dockerfile.production`. Se duerme sin visitas |
| API | No existe |
| Base de datos, volúmenes y buckets | No existen |
| Dominio `neuro-challenge.online` | Cloudflare delante, apunta a `frontend`, puerto 80 |

En febrero de 2026 Railway publicó los commits de `main`. Hay que contar con que **unir una PR a `main` publica la web**. Por eso la API y la base van primero.

## Qué hace falta

```mermaid
flowchart LR
    V[Visitante] --> C[Cloudflare]
    C --> F[frontend: ya existe]
    F -->|red interna| A[api: crear]
    A --> P[(Postgres: crear)]
```

No hacen falta buckets: el sitio no guarda archivos. La huella se dibuja en el navegador.

## Orden

1. **Subir la rama** `mejoras/organizar-proyecto`, sin unirla.
2. **Crear Postgres** en el mismo proyecto, con copias de seguridad si el plan las incluye.
3. **Crear el servicio `api`** desde esa rama, con las variables de abajo. Sin dominio público y con una sola instancia.
4. **Definir `API_URL`** en `frontend`: `http://api.railway.internal:8000`. La web vieja la ignora.
5. **Unir la PR a `main`.** Railway publica la web nueva.
6. **Pasar `api` a la rama `main`** y revisar la lista del final.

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
