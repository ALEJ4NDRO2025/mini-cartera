const { ErrorDeNegocio } = require('../errores');


// Lo que falta por pagar entre todas las cuotas.
function calcularSaldo(cuotas) {
  return cuotas.reduce((saldo, cuota) => saldo + cuota.valor - cuota.pagado, 0);
}

// Reparte el pago desde la cuota más antigua (R5).
// Recibe las cuotas ordenadas por número.
function repartirPago(cuotas, monto) {
  if (monto > calcularSaldo(cuotas)) {
    throw new ErrorDeNegocio('El pago supera el saldo pendiente del crédito'); // R6
  }

  const aplicaciones = [];
  let restante = monto;

  for (const cuota of cuotas) {
    const falta = cuota.valor - cuota.pagado; //cuanto le falta al vaso por llenar

    const montoAplicado = Math.min(falta, restante);//cunta agua hay que echarle

    if (montoAplicado > 0) {
      aplicaciones.push({ cuotaId: cuota.id, numero: cuota.numero, montoAplicado });
      restante -= montoAplicado;
    }
  }
  return aplicaciones;
}

module.exports = { calcularSaldo, repartirPago };