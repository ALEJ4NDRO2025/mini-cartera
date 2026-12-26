// Interés simple mensual (R2).
const PORCENTAJE_INTERES_MENSUAL = 2;

// Lo financiado más el interés, redondeado al peso (R2).
function calcularTotal(valorEquipo, cuotaInicial, numeroCuotas) {
  const financiado = valorEquipo - cuotaInicial;
  const porcentajeTotal = 100 + PORCENTAJE_INTERES_MENSUAL * numeroCuotas;
  return Math.round((financiado * porcentajeTotal) / 100);
}

// Cuotas iguales sin decimales; la última recoge lo que falta (R3).
function calcularValores(total, numeroCuotas) {
  const valorCuota = Math.floor(total / numeroCuotas);
  const ultimaCuota = total - valorCuota * (numeroCuotas - 1);

  const valores = [];
  for (let numero = 1; numero <= numeroCuotas; numero++) {
    valores.push(numero === numeroCuotas ? ultimaCuota : valorCuota);
  }
  return valores;
}

// Se cuenta desde la fecha de inicio para no perder el día original (R4).
function calcularVencimiento(fechaInicio, numero) {
  const [anio, mes, dia] = fechaInicio.split('-').map(Number);
  // El día 0 del mes siguiente es el último día del mes que buscamos.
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
