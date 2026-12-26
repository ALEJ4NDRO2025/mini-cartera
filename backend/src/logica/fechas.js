const MILISEGUNDOS_POR_DIA = 24 * 60 * 60 * 1000;

// La fecha de hoy en Colombia, sin importar dónde corra el servidor.
function hoyEnColombia() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' }).format(new Date());
}

// Días que han pasado desde el vencimiento. Negativo si aún no vence.
function calcularDiasDeAtraso(fechaVencimiento, hoy) {
  return (Date.parse(hoy) - Date.parse(fechaVencimiento)) / MILISEGUNDOS_POR_DIA;
}

module.exports = { hoyEnColombia, calcularDiasDeAtraso };