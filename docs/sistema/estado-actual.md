# Estado actual

Qué funciona, qué falla y qué falta, verificado contra el código.

Actualizado: 2026-12-24

**El sitio publicado sigue en la versión anterior.** En Railway solo existe el servicio `frontend`: no hay API ni base de datos, así que hoy no se guarda ninguna cuenta. Ver [despliegue](despliegue.md).

## Funciona en local y en las imágenes de producción

- 24 juegos, ronda diaria, Ráfaga con 15 microjuegos, reto de la semana, reto por enlace con fantasma, salas y duelos.
- Registro, entrada, recuperación de contraseña, borrar la cuenta y progreso sin cuenta que pasa a la cuenta.
- Racha con día de gracia, niveles, 30 logros, 5 temas, huella para compartir, rankings y perfiles.
- Español e inglés, sonido, vibración, menos movimiento e instalación con práctica sin conexión.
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

- **Carga de la portada:** la meta es menos de 2,5 s en 4G. Las mediciones locales dieron entre 2,4 y 3,9 s, con el equipo ocupado. Hay que medir en el sitio publicado.
- **Rankings:** antes de dar premios hace falta revisar las marcas a mano.
- **Trazo, Pulso y Órbita** dependen de la vista o del ritmo: no tienen versión para lector de pantalla.
