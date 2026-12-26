const test = require('node:test');
const assert = require('node:assert/strict');
const { calcularEstadoCuota, calcularEstadoCredito } = require('../src/logica/estados');

const crearCuotas = (pagado) => [
  { valor: 186666, pagado, fechaVencimiento: '2027-02-28' },
];

test('el crédito entra en mora solo después de 3 días', () => {
  assert.equal(calcularEstadoCredito(crearCuotas(0), '2027-03-03'), 'al día');
  assert.equal(calcularEstadoCredito(crearCuotas(0), '2027-03-04'), 'en mora');
});

test('el crédito sin saldo está terminado', () => {
  assert.equal(calcularEstadoCredito(crearCuotas(186666), '2027-12-31'), 'terminado');
});

test('la cuota puede estar pendiente, vencida o pagada', () => {
  assert.equal(calcularEstadoCuota(crearCuotas(0)[0], '2027-02-28'), 'pendiente');
  assert.equal(calcularEstadoCuota(crearCuotas(0)[0], '2027-03-01'), 'vencida');
  assert.equal(calcularEstadoCuota(crearCuotas(186666)[0], '2027-03-01'), 'pagada');
});