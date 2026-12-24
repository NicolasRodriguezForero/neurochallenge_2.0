# Spec: plataforma de juegos

## Qué la hace distinta

1. **Ráfaga:** microjuegos de 5 segundos encadenados, cada vez más rápido. Es el modo estrella: se entiende al verlo y da ganas de repetir.
2. **Fantasmas:** se compite contra la partida grabada de otra persona, sin que tenga que estar conectada.
3. **Huella del día:** cada ronda genera una figura única con tus resultados, lista para compartir.
4. **El color es el estímulo:** lo que ves en el juego es también la marca, el catálogo y las transiciones.

## Juegos: 24

Regla de diseño: se entiende en 3 segundos, se juega con un dedo y dura menos de 60 segundos (los dos triquis no tienen límite). La columna E indica la entrega del [plan](plan.md).

### Reflejos · verde

| Juego | Qué se hace | Mide | E |
| --- | --- | --- | --- |
| Reacción | Tocar apenas cambie el color | ms | Existe |
| Falsa alarma | Tocar con el círculo, contenerse con el cuadrado | aciertos y ms | 3 |
| Justo a tiempo | Detener un anillo exactamente sobre la marca | error en ms | 4 |
| Doble vía | Izquierda o derecha según la señal, y la regla se invierte | aciertos y ms | 5 |

### Memoria · cian

| Juego | Qué se hace | Mide | E |
| --- | --- | --- | --- |
| Secuencia | Repetir el orden de las casillas | nivel | Existe |
| Cuadrícula | Marcar las casillas que se vieron un instante | nivel | 3 |
| Orden | Los números se tapan tras el primer toque: seguir en orden | números | 3 |
| Cifras | Recordar un número que crece en cada nivel | dígitos | 4 |
| Eco | Avisar si la figura es igual a la de N pasos atrás | aciertos | 6 |

### Atención · rosa

| Juego | Qué se hace | Mide | E |
| --- | --- | --- | --- |
| Tinta | Elegir el color de la tinta, no la palabra escrita | aciertos y ms | 3 |
| El distinto | Hallar la casilla con un tono apenas diferente | nivel | 4 |
| Caza | Tocar del 1 al 25 en una tabla desordenada | segundos | 5 |
| Rastro | Seguir 3 bolas entre 8 iguales en movimiento | bolas | 6 |

### Coordinación · ámbar

| Juego | Qué se hace | Mide | E |
| --- | --- | --- | --- |
| Puntería | Dar a 15 blancos | ms por blanco | Existe |
| Pulso | Tocar al ritmo; el sonido se apaga y hay que mantenerlo | desvío en ms | 4 |
| Trazo | Recorrer un camino sin salirse | segundos | 5 |
| Órbita | Saltar de órbita en órbita con un toque | saltos | 5 |

### Estrategia · hielo

| Juego | Qué se hace | Mide | E |
| --- | --- | --- | --- |
| Triqui | Ganar a la máquina | victorias | Existe |
| Triqui infinito | Igual, pero la ficha más vieja desaparece | victorias | Existe |
| Cálculo | Decidir si la operación es correcta | aciertos | 3 |
| Luces | Apagar el tablero: cada toque cambia las vecinas | toques | 4 |
| Balanza | Elegir el lado que pesa más | aciertos | 5 |
| Camino | Cubrir todas las casillas con una sola línea | segundos | 6 |
| Patrón | Elegir la figura que sigue | nivel | 6 |

Son mecánicas conocidas con nombre, arte y ajuste propios. No se usan nombres ni aspecto de otros productos.

## Modos

| Modo | Cómo funciona | E |
| --- | --- | --- |
| Práctica | Cualquier juego, sin cuenta | 2 |
| Ronda diaria | 3 juegos de familias distintas, iguales para todos en la fecha | 3 |
| Ráfaga | Microjuegos de 5 s, 3 vidas, velocidad creciente | 5 |
| Reto por enlace | "Supera mis 243 ms", contra su fantasma si el juego lo permite | 5 |
| Reto de la semana | Un juego con la regla cambiada: espejo, a oscuras, doble velocidad | 6 |
| Duelo | 1 contra 1 en vivo, al mejor de 5 | 7 |
| Sala | Hasta 8 personas con un código, cada una en su teléfono; la pantalla grande muestra las posiciones | 7 |

## Espectáculo

- **Inundación:** al elegir un juego, su color crece desde la tarjeta hasta llenar la pantalla y se convierte en el escenario.
- **Sonido propio:** generado con Web Audio, sin archivos pesados. Cada familia tiene un timbre; los aciertos seguidos suben de nota y arman una melodía.
- **Impacto:** respuesta en el mismo cuadro del toque, vibración donde el teléfono lo permita, partículas solo en récords.
- **Cierre:** el número cuenta hasta tu resultado y cae sobre la regla junto a tus intentos previos.
- **Huella del día:** imagen cuadrada y vertical para historias, creada en el navegador.
- **Portada viva:** cada día abre con un estímulo distinto, siempre jugable en el primer toque.
- **Temas:** paletas y formas que se desbloquean jugando. Solo estéticos.

## Progreso

- Nivel por familia, según partidas y mejora propia.
- Récord, mediana y tendencia por juego.
- 30 logros, varios secretos.
- Racha con un día de gracia por semana. Perderla no quita nada ganado.
- Ranking del día y entre conocidos. Percentil desde 200 jugadores por juego.

## Reglas que no se negocian

- **Verde y coral se confunden con daltonismo rojo-verde.** Todo estímulo cambia también de forma, texto o posición.
- Nada parpadea más de 3 veces por segundo; movimiento reducido y silencio siempre disponibles.
- Táctil y ratón compiten por separado: los tiempos no son comparables.
- Sin promesas de mejora cognitiva y sin cifras inventadas.
- Sin cuenta obligatoria para jugar. La cuenta solo guarda y compara.

## Técnica

**Contrato de juego.** Cada juego vive en `frontend/src/juegos/<slug>/`:

| Archivo | Contenido |
| --- | --- |
| `definicion.ts` | nombre, familia, métrica, sentido del puntaje y versión de reglas |
| `logica.ts` | reglas puras, con semilla y sin React: se prueban solas |
| `Vista.tsx` | dibujo y entrada |
| `micro.ts` | versión de 5 segundos para Ráfaga, si aplica |

**Motor común** en `frontend/src/motor/`: azar con semilla, reloj, sonido, vibración, grabación, resultado y transiciones. Agregar un juego no debe tocar el motor.

- DOM y CSS por defecto. Canvas 2D solo en Rastro, Órbita, Trazo y Pulso. Sin motor de videojuegos externo.
- Cada juego se descarga al abrirlo. Límites comprimidos: 130 KB la carga inicial (hoy 106 KB) y 30 KB por juego.
- 60 cuadros por segundo en un teléfono de gama media.

**Backend.** `POST /api/partidas` entrega semilla e identificador firmado; `POST /api/partidas/{id}/resultado` recibe puntaje y eventos. El servidor rechaza partidas repetidas, duraciones imposibles y tiempos por debajo del límite humano. Esto frena trampas simples, no a quien programe un bot; por eso los rankings se revisan antes de dar premios.

**En vivo.** WebSockets de FastAPI con una sola instancia. Redis solo si hace falta una segunda.

**Interruptores.** Cada juego y modo nuevo sale apagado, se prueba en producción y se enciende sin redesplegar.
