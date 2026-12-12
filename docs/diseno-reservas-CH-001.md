# Diseño de reservas CH-001 (DIS-RES-01)

## Regla de disponibilidad

Una reserva nueva entra en conflicto cuando existe una reserva `CONFIRMADA` para la misma sala y fecha y se cumple:

```text
hora_inicio_existente < hora_fin_nueva
AND hora_fin_existente > hora_inicio_nueva
```

Los intervalos se tratan como semiabiertos `[inicio, fin)`, por lo que dos reservas consecutivas son válidas. Las reservas canceladas no participan en la consulta.

## Protección transaccional

El endpoint `POST /api/reservas` inicia una transacción y obtiene un bloqueo de fila de la sala activa con `SELECT ... FOR UPDATE`. Las solicitudes concurrentes para esa misma sala esperan a que termine la primera transacción. Bajo el aislamiento predeterminado `READ COMMITTED` de PostgreSQL, la consulta posterior de disponibilidad observa la reserva que haya confirmado la solicitud anterior. El bloqueo se libera al confirmar o revertir la transacción.

La respuesta para un conflicto es HTTP 409. Las validaciones de campos, de orden de horas y de sala inexistente conservan sus respuestas existentes.
