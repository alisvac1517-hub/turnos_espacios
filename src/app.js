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

app.post('/api/reservas', async (req, res, next) => {
  let client;
  let transactionStarted = false;
  let releaseError;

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

    client = await db.pool.connect();
    await client.query('BEGIN');
    transactionStarted = true;

    const sala = await client.query(
      'SELECT id FROM salas WHERE id = $1 AND activa = TRUE FOR UPDATE',
      [sala_id]
    );
    if (sala.rowCount === 0) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(404).json({ error: 'La sala no existe o está inactiva.' });
    }

    const conflicto = await client.query(
      `SELECT id FROM reservas
       WHERE sala_id = $1
         AND fecha = $2::date
         AND estado = 'CONFIRMADA'
         AND hora_inicio < $4::time
         AND hora_fin > $3::time
       LIMIT 1`,
      [sala_id, fecha, hora_inicio, hora_fin]
    );
    if (conflicto.rowCount > 0) {
      await client.query('ROLLBACK');
      transactionStarted = false;
      return res.status(409).json({ error: 'La sala ya tiene una reserva confirmada en ese horario.' });
    }

    const result = await client.query(
      `INSERT INTO reservas (sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo, estado`,
      [sala_id, solicitante, fecha, hora_inicio, hora_fin, motivo || null]
    );
    await client.query('COMMIT');
    transactionStarted = false;
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        releaseError = rollbackError;
        next(new AggregateError([error, rollbackError], 'La transacción de reserva y su reversión fallaron.'));
        return;
      }
    }
    next(error);
  } finally {
    if (client) client.release(releaseError);
  }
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