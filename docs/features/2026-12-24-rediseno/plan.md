> **Superado el 2026-12-24** por el [plan de la plataforma de juegos](../2026-12-24-plataforma-de-juegos/plan.md).

# Plan: rediseño y ronda diaria

Cada entrega se publica por separado y deja algo visible. Parte de NeuroChallenge con el stack actual; si se elige MindRush, se rehace.

## 1. Que lo actual funcione

- Backend: imagen de producción, migración inicial real, usuario repetido con error claro, CORS y `SECRET_KEY` obligatorios en producción.
- Frontend: registro conectado, sin contraseña en consola, correos largos aceptados, landing sin cifras inventadas.
- Producción: `/api` conectado al backend.

## 2. Lavado de cara

- Tokens de color y tipografía en `index.css`; se retiran degradados, brillos y el efecto del cursor.
- Portada jugable, catálogo, los 5 retos, resultado y acceso.
- Textos en español e inglés.
- IA del triqui infinito corregida.

## 3. Ronda diaria

- Backend: catálogo desde la base, `POST /api/results`, ronda del día con semilla.
- Frontend: ronda, racha, progreso y resultado para compartir. Sin cuenta se guarda en el navegador y pasa a la cuenta al registrarse.

## 4. Competir

- Enlace de reto y ranking del día.
- Validación de puntajes en el servidor: rechazo de tiempos imposibles y de envíos repetidos.

## Orden

1 antes que 3, porque la ronda necesita guardar puntajes. La 2 no depende del backend y puede avanzar a la vez que la 1.
