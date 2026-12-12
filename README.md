# Turnos de Espacios

Sistema de ejemplo para gestionar reservas de salas de estudio. Está preparado para abrirse en Visual Studio Code y ejecutarse con Docker Desktop.

**Tecnologías:** JavaScript, Node.js 20, Express 4 y PostgreSQL 16.

## 1. Requisitos
- Visual Studio Code.
- Docker Desktop iniciado.
- Extensión opcional: REST Client, para ejecutar el archivo `requests.http`.

No es necesario instalar Node.js ni PostgreSQL localmente para ejecutar los contenedores.

## 2. Ejecutar
Abre esta carpeta en VS Code y, desde la terminal integrada, ejecuta:

```bash
docker compose up --build -d
```

Verifica los contenedores:

```bash
docker compose ps
docker compose logs -f api
```

API: http://localhost:3000  
Comprobación: http://localhost:3000/api/health  
Salas: http://localhost:3000/api/salas  
Reservas: http://localhost:3000/api/reservas

Para detener:

```bash
docker compose down
```

Para borrar también los datos de prueba:

```bash
docker compose down -v
```

**Atención:** `down -v` elimina el volumen de PostgreSQL y sus datos.

## 3. Probar una reserva
Usa la extensión REST Client con `requests.http`, o Postman/Thunder Client.

Ejemplo de JSON:

```json
{
  "sala_id": 1,
  "solicitante": "María López",
  "fecha": "2026-12-10",
  "hora_inicio": "09:00",
  "hora_fin": "10:00",
  "motivo": "Trabajo en equipo"
}
```

## 4. Línea base y actividad de gestión de cambios
Este repositorio representa la **línea base LB-1.0 / v1.0.0**. La API permite registrar y consultar reservas, pero la creación todavía no evita reservas superpuestas. Esta limitación intencional sirve como punto de partida para la solicitud CH-001.

La solicitud y sus artefactos están en:
- `docs/CH-001-solicitud-cambio.md`
- `docs/matriz-impacto.md`
- `docs/control-versiones.md`

La rama `feature/CH-001-validar-solapamientos` contiene la implementación transaccional de CH-001 y las pruebas de disponibilidad. La integración y liberación siguen pendientes de revisión y aprobación formal.

## 5. Inicializar Git y fijar la línea base
Si el ZIP no contiene historial Git, ejecuta:

```bash
git init
git add .
git commit -m "chore: establecer linea base del sistema de reservas"
git branch -M main
git tag -a v1.0.0 -m "Linea base LB-1.0"
```

Después crea la rama del cambio:

```bash
git switch -c feature/CH-001-validar-solapamientos
```

No modifiques `main` directamente.

## 6. Pruebas
Instala dependencias con `npm install` y ejecuta `npm test` para las pruebas locales. Para probar CH-001 con PostgreSQL, inicia la base de datos con `docker compose up -d db` y ejecuta en PowerShell:

```powershell
$env:RUN_DATABASE_TESTS = "1"
npm test
Remove-Item Env:RUN_DATABASE_TESTS
```

Las pruebas de integración cubren solapamiento, intervalos consecutivos, salas distintas, reservas canceladas y solicitudes concurrentes.

## 7. Nota académica
Los identificadores de requisitos, diseños, casos de prueba y commits sugeridos son ejemplos. Los hashes, resultados, Pull Requests y capturas deben generarse realmente durante el trabajo.
