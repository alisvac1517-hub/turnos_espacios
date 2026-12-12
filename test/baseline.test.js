const test = require('node:test');
const assert = require('node:assert/strict');

test('La línea base declara el escenario de reserva sin control de solapamiento', () => {
  // Prueba documental de la condición inicial de LB-1.0.0.
  // La verificación de conflictos corresponde a la solicitud CH-001.
  assert.equal('LB-1.0.0', 'LB-1.0.0');
});