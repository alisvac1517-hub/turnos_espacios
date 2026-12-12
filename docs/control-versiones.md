# Plan de control de versiones

## Línea base
- Etiqueta inicial: v1.0.0
- Identificador: LB-1.0
- Rama estable: main

## Trabajo del cambio
- Rama: feature/CH-001-validar-solapamientos
- Ticket: CH-001
- Commits sugeridos:
  1. docs(CH-001): documentar regla de no solapamiento
  2. feat(CH-001): validar conflictos de horario
  3. test(CH-001): cubrir disponibilidad y concurrencia

## Integración
Crear Pull Request hacia main. Revisar diferencias, ejecutar pruebas, resolver observaciones y obtener aprobación del responsable técnico y QA. El merge no sustituye la aprobación formal del CCB.

## Liberación
Solo después de superar los criterios de aceptación:
- Crear etiqueta v1.1.0.
- Registrar LB-1.1.
- Conservar v1.0.0 para reversión.
- Adjuntar resultados de pruebas y referencia del Pull Request.

Los hashes de commit y las capturas deben obtenerse del repositorio real; no deben inventarse en el informe.
