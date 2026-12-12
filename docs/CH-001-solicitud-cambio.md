# Solicitud de cambio CH-001

**Proyecto:** Turnos de Espacios  
**Versión base:** v1.0.0 (LB-1.0)  
**Tipo:** Evolutivo / mejora de integridad  
**Prioridad propuesta:** Alta  
**Estado:** Implementación y pruebas locales realizadas; pendiente de revisión y decisión del CCB

## 1. Descripción
Incorporar una validación que impida confirmar dos reservas activas de la misma sala cuando correspondan a la misma fecha y sus intervalos horarios se superpongan.

## 2. Justificación
En la línea base v1.0.0 se validan los campos obligatorios y el orden de las horas, pero no se comprueba el cruce con otras reservas. Esto puede provocar que dos usuarios reserven la misma sala al mismo tiempo.

## 3. Alcance
- Actualizar el requisito funcional de creación de reservas.
- Diseñar la regla de detección de intervalos superpuestos.
- Modificar el endpoint POST /api/reservas.
- Añadir pruebas de horarios superpuestos, horarios consecutivos y salas distintas.
- Evaluar la concurrencia para evitar que dos solicitudes simultáneas superen la validación.

## 4. Criterios de aceptación
1. Rechazar una reserva si existe otra reserva CONFIRMADA de la misma sala y fecha con cruce horario.
2. Permitir intervalos consecutivos, por ejemplo 09:00–10:00 y 10:00–11:00.
3. Permitir el mismo horario en salas diferentes.
4. Ignorar reservas CANCELADAS al comprobar disponibilidad.
5. Responder con HTTP 409 Conflict cuando exista solapamiento.
6. Proteger la operación frente a solicitudes simultáneas mediante una estrategia transaccional adecuada.

## 5. Artefactos afectados
- REQ-RES-01: requisitos funcionales.
- DIS-RES-01: diseño del proceso de reserva.
- API-RES-01: endpoint POST /api/reservas.
- DB-RES-01: estrategia de integridad/concurrencia.
- CP-RES-01: pruebas de disponibilidad.

## 6. Análisis preliminar
Impacto alto en lógica de negocio y pruebas; medio en diseño y base de datos. El cambio es viable con Express y PostgreSQL, pero debe probarse la concurrencia, no solamente las solicitudes secuenciales.

## 7. Decisión técnica
Propuesta: aprobar con condiciones. No integrar a main ni etiquetar una nueva versión hasta que se cumplan todos los criterios de aceptación, las pruebas de regresión y la revisión del código.

La implementación serializa las reservas de una misma sala bloqueando su fila (`SELECT ... FOR UPDATE`) dentro de una transacción. Después busca reservas confirmadas del mismo día con la condición de intersección de intervalos semiabiertos; los límites consecutivos no se consideran solapados. La transacción se confirma únicamente después de insertar la reserva.

## 8. Evidencias requeridas para el cierre
Ticket aprobado, rama feature/CH-001-validar-solapamientos, commits vinculados, Pull Request revisado, resultados de pruebas, merge y etiqueta v1.1.0.

La rama y la línea base están registradas localmente. La publicación y la creación del Pull Request quedan pendientes de configurar un remoto; la integración y la etiqueta v1.1.0 quedan pendientes de revisión y aprobación.
