# Estado actual

Qué funciona, qué falla y qué falta, verificado contra el código.

Actualizado: 2026-12-28

La versión nueva está publicada en https://neuro-challenge.online. Se comprobó allí registro, sesión, partida, ranking y un duelo entre dos conexiones.

## Funciona

- 24 juegos, ronda diaria, Ráfaga con 15 microjuegos, reto de la semana, reto por enlace con fantasma, salas y duelos.
- Registro, entrada, recuperación de contraseña, borrar la cuenta y progreso sin cuenta que pasa a la cuenta.
- Racha con día de gracia, niveles, 30 logros, 5 temas, huella para compartir, rankings y perfiles.
- Portada que explica el sitio, con una demostración. Los juegos solo empiezan con el botón «Empezar». Cada uno explica antes cómo se juega y, al final, qué significa el resultado.
- Panel de administración: cuentas por actividad, suspender y borrar.
- Español al abrir e inglés si se elige, sonido, vibración, menos movimiento e instalación con práctica sin conexión.
- Migración desde una base creada con el código anterior.

## Sin probar

| Qué | Por qué |
| --- | --- |
| Envío real de correos | Falta la cuenta de Resend y verificar el dominio |
| Entrada con Google | Falta crear el cliente OAuth. Solo se probó la creación y el enlace de cuentas |
| Teléfonos reales | Solo se probó con tamaño de teléfono emulado |
| Salas por internet | 8 conexiones en pruebas automáticas y 2 en local; no 8 teléfonos |
| Si los juegos divierten | El plan pide probar cada uno con 3 personas. La dificultad es una primera estimación |

## Pendiente

- **Carga:** la meta es menos de 2,5 s en 4G lenta. Medida en el sitio el 2026-12-28, dio 2,0 s la portada y 1,5 s un juego.
- **Rankings:** antes de dar premios hace falta revisar las marcas a mano.
- **Trazo, Pulso y Órbita** dependen de la vista o del ritmo: no tienen versión para lector de pantalla.
