# Ejecución: más intuitivo

Construida el 2026-12-28. Un juego nuevo debe traer `pasos` y `termina` en su `definicion.ts`: una prueba lo exige.

## Cómo se probó

- Lint, tipos, 42 pruebas y compilación de la web. 41 pruebas del servidor.
- La pantalla previa de los 24 juegos en 320, 375 y 1280 píxeles, sin textos cortados.
- Una partida completa de Reacción en teléfono y escritorio.
- Imagen de producción con Nginx y la API: rutas, política de contenido, idioma, tema y escala de intentos.
- La instrucción que anota la copia, contra PostgreSQL 15. El script completo corre por primera vez al publicarse.

## Carga

Teléfono simulado, 1,6 Mbps, 150 ms de espera y procesador cuatro veces más lento. Mediana de tres, en local.

| Página | Antes | Después |
| --- | --- | --- |
| Portada | 4,9 s | 1,0 s |
| Un juego | 4,2 s | 0,9 s |

El sitio publicado dio 4,5 s antes del cambio. Hay que medirlo de nuevo al publicar.

## Falta

- Verlo con tres personas que no conozcan el sitio y en teléfonos reales.
