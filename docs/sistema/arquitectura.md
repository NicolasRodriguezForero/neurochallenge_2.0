# Arquitectura

Qué piezas tiene el sistema y cómo se conectan.

Actualizado: 2026-12-28

```mermaid
flowchart LR
    N[Navegador] --> F[Nginx: web compilada]
    F -->|/api y /r| B[FastAPI]
    F -->|WebSocket| B
    B --> P[(PostgreSQL 15)]
    B -.-> R[Resend: correos]
    B -.-> G[Google: entrada]
```

Los juegos corren en el navegador. El servidor entrega semillas, valida resultados y guarda. Si no responde, se juega igual y la marca queda en el navegador.

## Web

| Carpeta | Contenido |
| --- | --- |
| `src/juegos/<slug>/` | `definicion.ts` (reglas y textos), `logica.ts` (pura, con semilla), `Vista.tsx`, `Dibujo.tsx` y, si va en Ráfaga, `Micro.tsx` |
| `src/motor/` | Azar, reloj, sonido, entrada, escenario, partida, cierre e idioma. No conoce a ningún juego |
| `src/modos/` | Ráfaga y salas |
| `src/progreso/` | Partidas guardadas, racha, niveles, logros, temas y huella |
| `src/routes/` | Páginas. Las direcciones viejas (`/challenges/*`, `/signin`) redirigen |

**Páginas ya escritas.** Al compilar, `prerender.mjs` guarda en HTML la portada, el catálogo, los 24 juegos y otras páginas fijas, para que se lean antes de que llegue el JavaScript. La lista está en `src/prerender.tsx`. Las demás direcciones usan `app.html`, vacía. Lo que depende del día o de la persona aparece al arrancar.

**Reglas repetidas en dos lados.** El azar, la ronda del día, el reto de la semana y los puntos existen en `frontend/src/motor/` y en `backend/app/catalogo.py`. Las pruebas de ambos lados esperan los mismos valores. `backend/app/juegos.json` sale de las definiciones: `npm test -- -u` lo actualiza y la prueba falla si queda viejo.

## API

| Ruta | Uso | Sesión |
| --- | --- | --- |
| `POST /api/users/register`, `login`, `logout` | Cuenta y sesión | No |
| `GET /api/users/sesion`, `GET` y `PATCH /api/users/me`, `POST /me/borrar` | Quién soy, ajustes y borrar la cuenta | Sí |
| `POST /api/users/recuperar` y `/recuperar/confirmar` | Contraseña nueva por correo | No |
| `GET /api/auth/google/inicio` y `/regreso` | Entrada con Google | No |
| `POST /api/partidas` y `/partidas/{id}/resultado` | Semilla firmada y resultado | Opcional |
| `GET /api/progreso`, `POST /progreso/importar` | Partidas propias y las jugadas sin cuenta | Sí |
| `POST /api/retos`, `GET /api/retos/{id}`, `GET /r/{id}` | Reto por enlace y su vista previa | No |
| `GET /api/rankings/diaria`, `/semana`, `/juego/{slug}` | Tablas, por tipo de entrada | Opcional |
| `GET /api/perfiles/{nombre}`, `/api/seguidos` | Perfil público y conocidos | Opcional |
| `GET /api/config`, `PUT /config/apagados` | Juegos y modos apagados | Admin para cambiar |
| `GET /api/admin/cuentas`, `PUT .../{id}/suspension`, `POST .../{id}/borrar` | Panel: cuentas por actividad, suspender y borrar. Nunca devuelve el correo | Admin |
| `POST /api/conteos` | Suma anónima: primera partida, regreso al día 1 y 7 | No |
| `POST /api/salas`, `GET` y `WS /api/salas/{codigo}` | Salas y duelos | No |
| `GET /api/salud` | Revisa la base | No |
| `GET /api/salud/copia` | Falla si la última copia tiene más de 25 horas | No |

## Sesión y seguridad

- La sesión es un JWT en una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción. Cambiar la contraseña cierra las demás sesiones.
- El token de recuperación se guarda como hash, dura una hora y sirve una vez.
- Límite de intentos por dirección y por correo, en memoria.
- El servidor rechaza partidas repetidas, demasiado rápidas o fuera de rango. Frena trampas simples, no a quien programe un robot.
- En producción la API no arranca sin una `SECRET_KEY` propia.

**Una sola instancia del backend:** las salas y los límites viven en memoria. Con dos, haría falta Redis.

## Datos

| Tabla | Contenido |
| --- | --- |
| `users` | Cuentas |
| `partidas` | Resultados. Sin cuenta, sin dueño. `verificada` separa lo importado del navegador, que no entra a rankings |
| `retos` | Marcas compartidas, con semilla y recorrido del fantasma |
| `recuperaciones`, `seguidos`, `ajustes`, `conteos` | Lo que dice su nombre |

Las tablas las crea Alembic. La migración `a1c0d2e3f401` crea lo que falte, así sirve en una base nueva y en una que ya tenía tablas; `c3e2f4a5b603` quita las del modelo anterior y se detiene si tienen datos.

## Contenedores

| Archivo | Uso |
| --- | --- |
| `backend/Dockerfile` | Desarrollo: el código entra como volumen |
| `backend/Dockerfile.production` | Producción: código dentro, migra al arrancar, sin permisos de root |
| `frontend/Dockerfile` + `nginx.conf` | Local |
| `frontend/Dockerfile.production` + `nginx.production.conf` | Producción: sirve la web y reenvía `/api` a `API_URL` |
