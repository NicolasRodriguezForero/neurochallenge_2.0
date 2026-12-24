# Ejecución: plataforma de juegos

Construida el 2026-12-24 en local. Sin publicar.

## Qué se hizo de cada entrega

| Entrega | Hecho | Falta |
| --- | --- | --- |
| 1. Base sana | Todo el código | Publicar, cuenta de correo |
| 2. Cara nueva y motor | Todo | |
| 3. Ronda diaria | Todo el código | Cliente de Google |
| 4. Espectáculo | Todo | Medir 60 cuadros por segundo en un teléfono real |
| 5. Ráfaga y retos | Todo, con 15 microjuegos | |
| 6. Progreso | Todo | |
| 7. En vivo | Salas y duelos | Prueba con 8 teléfonos |
| 8. Lanzamiento | Instalable, sin conexión, cabeceras de seguridad, portada indexable | Ajustar dificultad con partidas reales, material de lanzamiento |

## Cambios frente a la spec

- **Eco** es siempre de dos pasos atrás; no sube de nivel.
- **Los triquis** no piden dificultad: la máquina mejora con cada victoria y la partida termina al perder.
- **Órbita y Puntería** muestran al rival como una marca punteada, no su recorrido completo.
- **La semilla de la ronda** sale de la fecha y es pública. Así se juega sin conexión, a cambio de que alguien pueda adelantarse a la ronda de mañana.
- **El tema claro** se retiró: la dirección aprobada es oscura.

- **El diseño y el modelo de datos anteriores** se borraron, con sus dependencias.

## Cómo se probó

- 37 pruebas del backend y 39 del frontend.
- Un robot jugó los 24 juegos de principio a fin leyendo la pantalla, sin errores en consola.
- Imágenes de producción juntas: sesión, WebSocket, API caída y modo sin conexión en Edge.

La prueba con el robot encontró un fallo: si el navegador se saltaba un cuadro, Falsa alarma medía desde un inicio viejo. Corregido también en Reacción y Justo a tiempo.

El robot no encontró otro: Progreso fallaba si solo se había jugado Ráfaga o el reto de la semana. Corregido.
