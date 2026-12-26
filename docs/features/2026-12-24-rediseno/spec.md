# Spec: rediseño y ronda diaria

## Problema

- No hay razón para volver: ningún puntaje se guarda y nada cambia de un día a otro.
- La portada describe el producto en lugar de dejar jugar, con cifras y testimonios sin respaldo.
- El aspecto (degradado cian a morado, brillos, vidrio) no se distingue de otras plantillas.

## Qué funciona hoy en este tipo de productos

| Tendencia | Evidencia | Aplicación aquí |
| --- | --- | --- |
| Ronda diaria igual para todos | [MindBenchmark](https://mindbenchmark.com/alternatives/human-benchmark) ya ofrece reto diario; es el formato de los juegos diarios tipo NYT | Tres retos en unos dos minutos, con la misma semilla por fecha |
| Rachas que perdonan | Duolingo midió +14% de retención al día 7 con un [protector de racha de fin de semana](https://blog.duolingo.com/improving-the-streak) | Racha con un día de gracia por semana |
| Jugar con conocidos | En Duolingo, quienes comparten racha con alguien completan 22% más su lección diaria ([dato observacional](https://blog.duolingo.com/product-lessons-friend-streak/)) | Enlace de reto: "supera mis 243 ms" |
| Duelos | [Senwitt](https://senwitt.com/compare/senwitt-vs-human-benchmark) anuncia 1 contra 1; [ReflexBench](https://reflexbench.com/) usa enlaces de reto | Primero enlace asíncrono; tiempo real solo si hay usuarios |
| Rankings pequeños | Un ranking global único [desanima a quien empieza](https://www.riddle.com/blog/use-cases/mini-games-retention-playbook/) (opinión de proveedores, no estudio) | Ranking del día y entre conocidos |
| Color saturado, tipografía grande, movimiento con medida | [Figma](https://www.figma.com/resource-library/web-design-trends/) y [Bubble](https://bubble.io/blog/web-design-trends/) coinciden en 2026 | Ver dirección visual |

Límite de la evidencia: casi todo lo publicado sobre juegos diarios viene de proveedores. Los datos de Duolingo son de la propia empresa y de un producto distinto.

### Lo que conviene no copiar

- **Prometer mejoras cognitivas.** Lumosity pagó 2 millones de dólares a la [FTC](https://www.ftc.gov/node/74151) por eso, y una revisión de 2016 encontró [poca evidencia](https://www.npr.org/sections/health-shots/2016/10/03/496120962/brain-game-claims-fail-a-big-scientific-test) de que el entrenamiento se transfiera a la vida diaria. Se mide y se compara; no se promete.
- **Percentiles sin datos.** Se muestran cuando un reto tenga al menos 200 jugadores. Antes, cada quien se compara consigo mismo.
- **Multijugador en vivo desde el inicio.** Sin usuarios conectados, las salas quedan vacías.

## Dirección visual

Idea: **el color es el estímulo**. Verde significa "actúa" y coral significa "espera", en el juego y en la marca.

- Fondo `#050A0F`, superficies `#0D1520`, verde `#00FF87`, cian `#00CFFF`, coral `#FF6B5E` y ámbar `#FFC24B`. Colores planos: sin degradados, brillos ni vidrio.
- Plus Jakarta Sans en títulos y resultados, Inter en texto.
- La portada es el juego de reacción. Se juega sin cuenta, en el primer toque. **Superado** por la [portada del 2026-12-26](../2026-12-26-portada/spec.md).
- Cada reto se presenta con su propio estímulo en movimiento, no con un icono.
- Animación solo si comunica algo, y se apaga con `prefers-reduced-motion`.
- Tema oscuro único en la primera versión.

## Alcance

**Entra:** identidad nueva en todas las pantallas, español e inglés, ronda diaria, guardado de puntajes, racha con día de gracia, resultado para compartir, enlace de reto y progreso personal.

**Después:** ligas, duelos en vivo, logros y retos nuevos (Stroop, memoria numérica, memoria visual, búsqueda visual).

## Cómo sabremos si funcionó

Con analítica desde la primera entrega: porcentaje que juega en la primera visita, porcentaje que vuelve al día 1 y al día 7, y rondas compartidas. Hoy no hay medición, así que la primera semana fija la línea base.
