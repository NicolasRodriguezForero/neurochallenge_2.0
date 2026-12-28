# Despliegue

Dónde está publicado el sitio y cómo subir la versión nueva.

Actualizado: 2026-12-28. La versión nueva está publicada desde ese día.

## Qué hay hoy

Revisado el 2026-12-24 en Railway, proyecto `Neurochallenge`, entorno `production`.

| Pieza | Estado |
| --- | --- |
| Servicio `frontend` | Activo. Rama `main`, carpeta `/frontend`, `Dockerfile.production`. Se duerme sin visitas |
| Servicio `api` | Activo. Rama `main`, carpeta `/backend`, `Dockerfile.production`. Sin dominio público |
| Servicio `Postgres` | Activo. PostgreSQL 18, con volumen y sin acceso público |
| Servicio `copias` | Copia nocturna de la base. Rama `main`, carpeta `/copias` |
| Bucket `respaldos` | Privado. Solo guarda las copias |
| Dominio `neuro-challenge.online` | Cloudflare delante, apunta a `frontend`, puerto 80 |

Los dos servicios siguen `main`: **unir una PR publica la web y la API**. `frontend` llega a la API por `API_URL`, en la red interna.

## Cómo se conecta

```mermaid
flowchart LR
    V[Visitante] --> C[Cloudflare]
    C --> F[frontend]
    F -->|red interna| A[api]
    A --> P[(Postgres)]
```

## Lo que falta

- **Correo:** sin `RESEND_API_KEY` y `CORREO_REMITENTE` no se pueden recuperar contraseñas.
- **Analítica de Cloudflare:** su código llega con la página, pero la política de contenido lo bloquea. Apagarla en Cloudflare o permitirla y contarlo en la página de privacidad.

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

## Copias de la base

**Automáticas.** El servicio `copias` corre cada día a las 3 a. m. de Colombia (`0 8 * * *` UTC), guarda la base en el bucket privado `respaldos` y se apaga. Su código está en `copias/`. Las copias propias de Railway exigen el plan Pro.

| Carpeta | Cuándo | Se guarda |
| --- | --- | --- |
| `diaria/` | Cada día | 14 días |
| `semanal/` | Domingos | 59 días |

El bucket borra solo lo viejo. La página de privacidad promete 60 días como máximo: si se cambia un plazo, se cambia allá también.

**Aviso si falla.** Al terminar, `copias` anota la fecha en la base. El flujo `Copia de la base` de GitHub la revisa cada día y falla si tiene más de 25 horas; GitHub manda entonces un correo a quien editó por última vez el horario del flujo. Depende de tener activos los avisos de Actions en la cuenta. GitHub apaga los flujos programados tras 60 días sin cambios en el repositorio: avisa antes y se reactiva con un botón.

**Revisar cada mes** que el archivo más nuevo del bucket es de hoy.

**Restaurar.** Bajar el archivo con las credenciales del bucket (`railway bucket credentials -b respaldos`) y correr, desde PostgreSQL 18:

```sh
pg_restore --no-owner --exit-on-error -d <base-nueva> neurochallenge-AAAA-MM-DDTHHMM.dump
```

Siempre en una base nueva; después se apunta `DATABASE_URL` de `api` a ella. Se probó el 2026-12-24 con una copia bajada del bucket.

**A mano, fuera de Railway.** Conviene antes de una migración delicada. En Git Bash, con el proyecto enlazado (`railway link`):

```sh
railway ssh -s Postgres 'sh -c "echo INICIO; pg_dump -Fc -U $POSTGRES_USER -d $POSTGRES_DB | base64; echo FIN"' </dev/null \
  | tr -d '\r' | sed -n '/^INICIO/,/^FIN/p' | grep -vE '^(INICIO|FIN)' | base64 -d > neurochallenge.dump
```

El archivo lleva correos de personas: no va al repositorio ni a carpetas compartidas.

## Volver atrás

En Railway, volver a publicar el despliegue anterior de la web. La versión de marzo de 2026 no usa la API, así que las cuentas quedan intactas mientras tanto.

## Primera cuenta de administración

Con ella se abre `/panel` y se apagan juegos o modos sin desplegar (`PUT /api/config/apagados`). Primero se crea la cuenta en el sitio, como cualquier otra; después, con el proyecto enlazado:

```sh
railway ssh -s api 'ADMIN_EMAIL=<correo de la cuenta> python -m app.db.create_admin_user'
```

Solo sirve para la primera. Si no hay una cuenta con ese correo, `ADMIN_PASSWORD` permite crearla.
