---
estado: aceptado
fecha: 2026-12-24
toca: backend, frontend
---

# Autenticación: propia o con Firebase

## Contexto

El backend ya registra, inicia sesión con JWT y guarda contraseñas con bcrypt, con pruebas. En local funciona; en el sitio publicado falla porque `/api` no llega al backend, no por el código de acceso. Los puntajes, rachas y rankings viven en PostgreSQL y dependen del usuario.

## Opciones

| | A. Propia, en FastAPI | B. Firebase Authentication |
| --- | --- | --- |
| Ya hecho | Registro, login y perfil | Nada |
| Por hacer | Recuperar contraseña, límite de intentos, cookie segura y Google | Integrar SDK, validar tokens y enlazar cada usuario con PostgreSQL |
| Gana | Un solo lugar para usuarios y puntajes | Recuperación, verificación y Google resueltos |
| Pierde | La seguridad del acceso la mantenemos nosotros | Usuarios en dos sistemas y dependencia de un proveedor |

## Decisión

Opción A, con Google directo en la entrega 3.

Se descarta B: NeuroChallenge no comparte cuentas con otras apps. Cambiarlo después implica migrar usuarios.
