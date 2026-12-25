const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calcularTotal,
  calcularValores,
  calcularVencimiento,
  generarPlan,
} = require('../src/logica/planCuotas');

// Todos los datos salen del ejemplo del enunciado.

test('calcula el total a pagar del ejemplo del enunciado', () => {
  assert.equal(calcularTotal(1200000, 200000, 6), 1120000);
});

test('la última cuota absorbe la diferencia', () => {
  assert.deepEqual(
    calcularValores(1120000, 6),
    [186666, 186666, 186666, 186666, 186666, 186670],
  );
});

test('conserva el día de inicio o usa el último día del mes', () => {
  const vencimientos = [1, 2, 3, 4, 5, 6].map((numero) =>
    calcularVencimiento('2027-01-31', numero),
  );
  assert.deepEqual(vencimientos, [
    '2027-02-28', '2027-03-31', '2027-04-30',
    '2027-05-31', '2027-06-30', '2027-07-31',
  ]);
});

test('genera el plan completo del ejemplo del enunciado', () => {
  const plan = generarPlan({
    valorEquipo: 1200000,
    cuotaInicial: 200000,
    numeroCuotas: 6,
    fechaInicio: '2027-01-31',
  });

  assert.deepEqual(plan, [
    { numero: 1, fechaVencimiento: '2027-02-28', valor: 186666 },
    { numero: 2, fechaVencimiento: '2027-03-31', valor: 186666 },
    { numero: 3, fechaVencimiento: '2027-04-30', valor: 186666 },
    { numero: 4, fechaVencimiento: '2027-05-31', valor: 186666 },
    { numero: 5, fechaVencimiento: '2027-06-30', valor: 186666 },
    { numero: 6, fechaVencimiento: '2027-07-31', valor: 186670 },
  ]);
});