# Ejecución: portada, logo y firma

Construida el 2026-12-26.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Nombre, oficio, empresa y lema del pie | `frontend/src/autor.ts` |
| Texto de la dedicatoria | `frontend/src/componentes/Dedicatoria.tsx` |
| Logo | `frontend/src/componentes/Logo.tsx` y, en `frontend/public/`, `icono.svg`, `favicon.svg` y sus versiones PNG e ICO: mismo trazo, se cambian juntos y se sube el `?v=` de `index.html`, `manifest.webmanifest` y `vite.config.ts` |

## Falta

- Probar en teléfonos reales.

## Cómo se probó

- Lint, pruebas y compilación de la web. Dos pruebas nuevas del idioma inicial.
- En 320, 375 y 1280 píxeles: tocar la lámina no empieza el juego, el botón sí; cambio de idioma y dedicatoria.
- Con los contenedores: registro, salida, entrada, clave equivocada, nombre y correo repetidos, partida que llega al ranking con dos cuentas, progreso y borrado de cuenta.
