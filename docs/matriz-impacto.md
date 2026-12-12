# Matriz de impacto CH-001

| Requisito | Diseño | Código | Pruebas |
|---|---|---|---|
| REQ-RES-01: no permitir reservas superpuestas de la misma sala y fecha | DIS-RES-01: comparar intervalos horarios antes de confirmar | API-RES-01: modificar POST /api/reservas; DB-RES-01: proteger concurrencia | CP-RES-01: mismo horario; CP-RES-02: cruce parcial; CP-RES-03: intervalos consecutivos; CP-RES-04: salas distintas; CP-RES-05: reserva cancelada; CP-RES-06: solicitudes simultáneas |

## Evaluación
- Requisitos: alto, se agrega una regla de negocio.
- Diseño: medio/alto, se incorpora validación previa y estrategia transaccional.
- Código: alto, se modifica el endpoint de creación.
- Pruebas: alto, se amplía cobertura funcional, integración y concurrencia.
- Datos: medio, se debe revisar la integridad en PostgreSQL.
- Documentación: medio, se actualiza el requisito y el diseño.

Los identificadores y la matriz son artefactos académicos propuestos para gestionar CH-001.
