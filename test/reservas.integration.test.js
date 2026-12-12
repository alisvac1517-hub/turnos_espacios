const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/app');
const db = require('../src/db');

const enabled = process.env.RUN_DATABASE_TESTS === '1';
const testDate = new Date(Date.UTC(2040, 0, 1 + (process.pid % 5000)))
  .toISOString()
  .slice(0, 10);
const requester = `CH001 test ${process.pid}`;
let server;
let baseUrl;

describe('POST /api/reservas - CH-001', { skip: !enabled }, () => {
  before(async () => {
    server = app.listen(0);
    await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    await db.query('SELECT 1');
  });

  after(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
      });
    }
    await db.query('DELETE FROM reservas WHERE fecha = $1 AND solicitante = $2', [testDate, requester]);
    await db.pool.end();
  });

  async function createReservation(salaId, horaInicio, horaFin) {
    return fetch(`${baseUrl}/api/reservas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        sala_id: salaId,
        solicitante: requester,
        fecha: testDate,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        motivo: 'Prueba automatizada CH-001'
      })
    });
  }

  it('rechaza intervalos que se superponen en la misma sala y fecha', async () => {
    assert.equal((await createReservation(1, '09:00', '10:00')).status, 201);
    assert.equal((await createReservation(1, '09:30', '10:30')).status, 409);
  });

  it('permite reservas consecutivas', async () => {
    assert.equal((await createReservation(1, '10:00', '11:00')).status, 201);
    assert.equal((await createReservation(1, '11:00', '12:00')).status, 201);
  });

  it('permite el mismo horario en salas diferentes', async () => {
    assert.equal((await createReservation(1, '13:00', '14:00')).status, 201);
    assert.equal((await createReservation(2, '13:00', '14:00')).status, 201);
  });

  it('ignora reservas canceladas al comprobar disponibilidad', async () => {
    const original = await createReservation(1, '15:00', '16:00');
    assert.equal(original.status, 201);
    const reservation = await original.json();

    const cancellation = await fetch(`${baseUrl}/api/reservas/${reservation.id}`, {
      method: 'DELETE'
    });
    assert.equal(cancellation.status, 200);
    assert.equal((await createReservation(1, '15:00', '16:00')).status, 201);
  });

  it('serializa solicitudes concurrentes para evitar confirmar ambas', async () => {
    const responses = await Promise.all([
      createReservation(1, '18:00', '19:00'),
      createReservation(1, '18:00', '19:00')
    ]);

    assert.deepEqual(responses.map(response => response.status).sort(), [201, 409]);
  });
});
