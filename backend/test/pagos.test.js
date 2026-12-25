const test = require('node:test');
const assert = require('node:assert/strict');
const { calcularSaldo, repartirPago } = require('../src/logica/pagos');

// Las 6 cuotas del ejemplo. "pagados" dice cuánto lleva cada una.
function crearCuotas(pagados = []) {
  const valores = [186666, 186666, 186666, 186666, 186666, 186670];
  return valores.map((valor, indice) => ({
    id: 101 + indice,
    numero: indice + 1,
    valor,
    pagado: pagados[indice] ?? 0,
  }));
}

test('un pago cubre la cuota más antigua y el resto pasa a la siguiente', () => {
  assert.deepEqual(repartirPago(crearCuotas(), 200000), [
    { cuotaId: 101, numero: 1, montoAplicado: 186666 },
    { cuotaId: 102, numero: 2, montoAplicado: 13334 },
  ]);
});

test('el saldo queda en 920.000 después del pago del ejemplo', () => {
  assert.equal(calcularSaldo(crearCuotas([186666, 13334])), 920000);
});

test('el segundo pago completa la cuota abonada y sigue con la próxima', () => {
  assert.deepEqual(repartirPago(crearCuotas([186666, 13334]), 200000), [
    { cuotaId: 102, numero: 2, montoAplicado: 173332 },
    { cuotaId: 103, numero: 3, montoAplicado: 26668 },
  ]);
});

test('permite pagar exactamente todo el saldo', () => {
  const aplicaciones = repartirPago(crearCuotas(), 1120000);
  const totalAplicado = aplicaciones.reduce((suma, a) => suma + a.montoAplicado, 0);
  assert.equal(aplicaciones.length, 6);
  assert.equal(totalAplicado, 1120000);
});

test('rechaza un pago mayor que el saldo', () => {
  assert.throws(() => repartirPago(crearCuotas(), 1120001), /supera el saldo/);
});