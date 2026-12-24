# Plan: plataforma de juegos

8 entregas. Cada una se publica sola, tiene su rama y su PR, y termina en algo que se puede jugar o ver. Reemplaza al [plan del rediseño](../2026-12-24-rediseno/plan.md). Las tareas, fechas y el avance se llevan solo en Jira (proyecto NCH).

| Entrega | Resultado visible | Juegos |
| --- | --- | --- |
| 1. Base sana | Registro y login funcionan en el sitio real | 5 |
| 2. Cara nueva | El sitio se ve y se siente como la maqueta | 5 |
| 3. Ronda diaria | Hay razón para volver mañana | 10 |
| 4. Espectáculo | Sonido, inundación y huella para compartir | 15 |
| 5. Ráfaga y retos | Modo estrella y "supera mi marca" | 20 |
| 6. Progreso | Niveles, logros y reto de la semana | 24 |
| 7. En vivo | Duelos y salas con código | 24 |
| 8. Lanzamiento | Instalable, medido y pulido | 24 |

## 1. Base sana

- Imagen de producción del backend y `/api` conectado en el sitio
- Migración inicial real; se retira `create_all()`
- Registro conectado, sin contraseña en consola; correos largos aceptados
- Usuario repetido con error claro; CORS y `SECRET_KEY` obligatorios en producción
- Recuperación de contraseña, límite de intentos y sesión en cookie segura
- Fuera cifras y testimonios sin respaldo

**Listo cuando:** una persona se registra e inicia sesión en neuro-challenge.online.

## 2. Cara nueva y motor

- Tokens de color y tipografía; fuera degradados, brillos y vidrio
- Portada jugable, catálogo, resultado y acceso
- Motor común y contrato de juego
- Los 5 juegos migrados; IA del triqui infinito corregida
- Español e inglés; señales que no dependen solo del color
- Analítica sin datos personales: primera partida, regreso al día 1 y al día 7

**Listo cuando:** los 5 juegos corren sobre el motor y agregar uno de prueba no obliga a tocarlo.

## 3. Ronda diaria

- Partidas y resultados en el backend, con validación
- Ronda con semilla por fecha, racha con día de gracia y progreso personal
- Progreso sin cuenta que pasa a la cuenta al registrarse
- Entrada con Google
- Juegos: Falsa alarma, Cuadrícula, Orden, Tinta y Cálculo

**Listo cuando:** dos personas en equipos distintos reciben la misma ronda y ven sus resultados en el ranking del día.

## 4. Espectáculo

- Sonido por familia, vibración y respuesta al toque
- Inundación entre catálogo y juego
- Cierre de partida y huella del día en imagen
- Juegos: Justo a tiempo, Cifras, El distinto, Pulso y Luces

**Listo cuando:** la huella se comparte desde un teléfono y todo sigue a 60 cuadros por segundo.

## 5. Ráfaga y retos

- Ráfaga con al menos 12 microjuegos
- Reto por enlace, con vista previa en redes
- Grabación y fantasmas en Puntería, Trazo y Órbita
- Juegos: Doble vía, Caza, Trazo, Órbita y Balanza

**Listo cuando:** alguien sin cuenta abre un enlace, juega y ve si ganó.

## 6. Progreso

- Niveles por familia, 30 logros y temas desbloqueables
- Perfil con tendencias; público o privado
- Reto de la semana
- Juegos: Eco, Rastro, Camino y Patrón

**Listo cuando:** el perfil explica en una pantalla en qué se mejora y qué sigue.

## 7. En vivo

- Salas con código para hasta 8 personas y pantalla grande
- Duelos al mejor de 5, por invitación
- Reconexión y salida limpia

**Antes de empezar:** revisar cuánta gente usa los retos por enlace. Si casi nadie, se hacen solo las salas, que funcionan con un grupo reunido.

**Listo cuando:** 8 teléfonos completan una sala sin desincronizarse.

## 8. Lanzamiento

- Instalable, con práctica sin conexión
- Revisión de accesibilidad, rendimiento y seguridad
- Ajuste de dificultad con partidas reales
- Portada indexable y material de lanzamiento

**Listo cuando:** carga en menos de 2,5 segundos en 4G y no quedan fallos altos.

## Orden y recortes

- 1 y 2 pueden avanzar a la vez. De la 3 en adelante, cada una usa la anterior.
- Si hay que recortar, primero caen duelos, luego temas y luego los juegos de la entrega 6. No se recortan motor, ronda diaria ni Ráfaga.
- Un juego que no divierte en su primera prueba se rehace o se descarta, aunque baje el total de 24.

## Riesgos

| Riesgo | Respuesta |
| --- | --- |
| Muchos juegos y ninguno memorable | Máximo 5 por entrega, probados con al menos 3 personas |
| Puntajes con trampa | Validación en servidor y rankings diarios que se reinician |
| Tiempos distintos según pantalla y equipo | Rankings separados por tipo de entrada; comparación principal con uno mismo |
| Salas vacías | Todo lo social funciona primero sin que el otro esté conectado |
