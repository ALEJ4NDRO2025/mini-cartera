const PORCENTAJE_INTERES_MENSUAL = 2;// porcentaje

function calcularTotal(valorEquipo, cuotaInicial, numeroCuotas) {
  const financiado = valorEquipo - cuotaInicial;
  const porcentajeTotal = 100 + PORCENTAJE_INTERES_MENSUAL * numeroCuotas;
  return Math.round((financiado * porcentajeTotal) / 100);//calcula el 112 de el valor total
}

function calcularValores(total, numeroCuotas) { //de cuanto cada cuota
  const valorCuota = Math.floor(total / numeroCuotas);
  const ultimaCuota = total - valorCuota * (numeroCuotas - 1);

  const valores = [];//devuelve una lista donde se guarda nlos valores de cada cuota
  for (let numero = 1; numero <= numeroCuotas; numero++) {
    valores.push(numero === numeroCuotas ? ultimaCuota : valorCuota);
  }
  return valores;
}


function calcularVencimiento(fechaInicio, numero) {
  const [anio, mes, dia] = fechaInicio.split('-').map(Number);
  const ultimoDiaDelMes = new Date(Date.UTC(anio, mes + numero, 0)).getUTCDate();
  const diaVencimiento = Math.min(dia, ultimoDiaDelMes);
  return new Date(Date.UTC(anio, mes - 1 + numero, diaVencimiento))
    .toISOString()
    .slice(0, 10);
}

// Une todo: una cuota con número, vencimiento y valor por cada mes.
function generarPlan({ valorEquipo, cuotaInicial, numeroCuotas, fechaInicio }) {
  const total = calcularTotal(valorEquipo, cuotaInicial, numeroCuotas);

  return calcularValores(total, numeroCuotas).map((valor, indice) => ({
    numero: indice + 1,
    fechaVencimiento: calcularVencimiento(fechaInicio, indice + 1),
    valor,
  }));
}

module.exports = { calcularTotal, calcularValores, calcularVencimiento, generarPlan };
