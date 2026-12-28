# Spec: panel de administración

Una página en `/panel`, solo para cuentas con permiso de administración. Se abre desde «Cuenta».

## Estados

| Estado | Regla |
| --- | --- |
| Constante | Jugó en los últimos 3 días |
| Activa | Jugó en los últimos 10 días. El total de activas incluye las constantes |
| Ocasional | Jugó hace entre 10 y 30 días |
| Sin estrenar | Se creó hace menos de 30 días y no ha jugado |
| Inactiva | Más de 30 días sin jugar, o sin haber jugado desde que se creó |
| Suspendida | La suspendió administración. No cuenta en los demás estados |

«Ocasional» y «Sin estrenar» cubren lo que las otras definiciones dejaban por fuera. Se mide por partidas, no por entradas: el sitio no guarda cuándo entra cada persona.

## Acciones

- **Suspender:** no puede entrar, se cierran sus sesiones y sale de rankings y perfiles. No se borra nada y se puede reactivar.
- **Borrar:** elimina la cuenta y sus partidas. Pide escribir el nombre. No se puede deshacer.
- Las cuentas de administración, incluida la propia, no se cambian desde el panel.

## Datos personales

El servidor no envía el correo al panel. Se ve el nombre de jugador, que ya es público en los rankings, las fechas y el número de partidas. La página de privacidad lo cuenta.

## Fuera

Pausar juegos. La ruta existe en la API, pero no va en el panel.
