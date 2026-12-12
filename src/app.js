const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    sistema: 'Turnos de Espacios',
    version: '1.0.0',
    descripcion: 'API para administrar salas y reservas',
    endpoints: ['/api/salas', '/api/reservas', '/api/reservas/:id']
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ estado: 'OK', base_datos: 'conectada' });
  } catch {
    res.status(503).json({ estado: 'ERROR', base_datos: 'no disponible' });
  }
});

app.get('/api/salas', async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, nombre, capacidad, activa FROM salas ORDER BY id'
    );
    res.json(result.rows);
  } catch (error) { next(error); }
});

app.get('/api/reservas', async (req, res, next) => {
  try {
    const { fecha } = req.query;
    const result = await db.query(
      `SELECT r.id, r.sala_id, s.nombre AS sala, r.solicitante,
              r.fecha, r.hora_inicio, r.hora_fin, r.motivo, r.estado
       FROM reservas r JOIN salas s ON s.id = r.sala_id
       WHERE ($1::date IS NULL OR r.fecha = $1::date)
       ORDER BY r.fecha, r.hora_inicio`,
      [fecha || null]
    );
    res.json(result.rows);
  } catch (error) { next(error); }
});

/*
 * LINEA BASE v1.0.0:
 * El alta valida los datos y que la hora inicial sea menor que la final,
 * pero todavía NO comprueba si existe otra reserva que se cruce en horario.
 * Esa limitación permite plantear la solicitud de cambio CH-001.
 */
app.post('/api/reservas', async (req, res, next) => {
  try {
    const { sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo } = req.body;

    if (!sala_id || !solicitante || !fecha || !hora_inicio || !hora_fin) {
      return res.status(400).json({
        error: 'Faltan datos obligatorios: sala_id, solicitante, fecha, hora_inicio y hora_fin.'
      });
    }

    if (hora_inicio >= hora_fin) {
      return res.status(400).json({ error: 'La hora de inicio debe ser anterior a la hora de fin.' });
    }

    const sala = await db.query(
      'SELECT id FROM salas WHERE id = $1 AND activa = TRUE',
      [sala_id]
    );
    if (sala.rowCount === 0) {
      return res.status(404).json({ error: 'La sala no existe o está inactiva.' });
    }

    const result = await db.query(
      `INSERT INTO reservas (sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo, estado`,
      [sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { next(error); }
});

app.get('/api/reservas/:id', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT r.*, s.nombre AS sala FROM reservas r
       JOIN salas s ON s.id = r.sala_id WHERE r.id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Reserva no encontrada.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.delete('/api/reservas/:id', async (req, res, next) => {
  try {
    const result = await db.query(
      `UPDATE reservas SET estado = 'CANCELADA'
       WHERE id = $1 RETURNING id, estado`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Reserva no encontrada.' });
    res.json(result.rows[0]);
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

module.exports = app;