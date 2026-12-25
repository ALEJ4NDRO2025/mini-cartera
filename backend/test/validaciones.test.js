const test = require('node:test');
const assert = require('node:assert/strict');
const { validarCredito, validarPago } = require('../src/logica/validaciones');

const credito = {
  cedula: '1075000111', nombre: 'Ana Pérez', valorEquipo: 1200000,
  cuotaInicial: 200000, numeroCuotas: 6, fechaInicio: '2027-01-31',
};
const pago = { monto: 200000, fechaPago: '2027-02-28', referencia: 'REC-001' };
const HOY = '2027-02-28';

test('acepta un crédito y un pago válidos', () => {
  assert.deepEqual(validarCredito(credito), credito);
  assert.deepEqual(validarPago(pago, HOY), pago);
});

test('rechaza créditos con datos inválidos', () => {
  const casos = [
    { cedula: 'ABC123' }, { cedula: '12345' }, { cedula: '12345678901' },
    { nombre: '  ' }, { valorEquipo: 1200000.5 }, { cuotaInicial: 1200000 },
    { numeroCuotas: 0 }, { numeroCuotas: 13 }, { fechaInicio: '2027-02-30' },
  ];
  for (const cambio of casos) {
    assert.throws(() => validarCredito({ ...credito, ...cambio }), JSON.stringify(cambio));
  }
});

test('rechaza pagos con datos inválidos', () => {
  const casos = [
    { monto: 0 }, { monto: -1 }, { monto: 10.5 },
    { fechaPago: '2027-03-01' }, { referencia: '' },
  ];
  for (const cambio of casos) {
    assert.throws(() => validarPago({ ...pago, ...cambio }, HOY), JSON.stringify(cambio));
  }
});
