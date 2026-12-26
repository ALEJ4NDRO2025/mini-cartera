const { calcularSaldo } = require('./pagos');
const { calcularDiasDeAtraso } = require('./fechas');

// Un crédito entra en mora después de este número de días (R8).
const DIAS_DE_GRACIA = 3;

function calcularEstadoCuota(cuota, hoy) {
  if (cuota.pagado >= cuota.valor) return 'pagada';
  return calcularDiasDeAtraso(cuota.fechaVencimiento, hoy) > 0 ? 'vencida' : 'pendiente';
}

function calcularEstadoCredito(cuotas, hoy) {
  if (calcularSaldo(cuotas) === 0) return 'terminado';

  const estaEnMora = cuotas.some(
    (cuota) =>
      cuota.pagado < cuota.valor &&
      calcularDiasDeAtraso(cuota.fechaVencimiento, hoy) > DIAS_DE_GRACIA,
  );
  return estaEnMora ? 'en mora' : 'al día';
}

module.exports = { calcularEstadoCuota, calcularEstadoCredito };