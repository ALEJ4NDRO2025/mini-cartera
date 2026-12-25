const { ErrorDeNegocio } = require('./errores.js');

function exigir(condicion, mensaje) {
  if (!condicion) throw new ErrorDeNegocio(mensaje);
}

// Rechaza también fechas que no existen, como 2027-02-30.
function esFechaValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

// La fecha de hoy en Colombia, sin importar dónde corra el servidor.
function hoyEnColombia() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' }).format(new Date());
}

function validarCredito(datos = {}) {
  const { cedula, nombre, valorEquipo, cuotaInicial, numeroCuotas, fechaInicio } = datos;

  exigir(typeof cedula === 'string' && /^\d{6,10}$/.test(cedula),
    'La cédula debe tener entre 6 y 10 dígitos, sin letras ni puntos');
  exigir(typeof nombre === 'string' && nombre.trim() && nombre.trim().length <= 120,
    'El nombre es obligatorio y admite hasta 120 caracteres');
  exigir(Number.isInteger(valorEquipo) && valorEquipo > 0,
    'El valor del equipo debe ser un entero mayor que cero');
  exigir(Number.isInteger(cuotaInicial) && cuotaInicial >= 0 && cuotaInicial < valorEquipo,
    'La cuota inicial debe ser un entero menor que el valor del equipo');
  exigir(Number.isInteger(numeroCuotas) && numeroCuotas >= 1 && numeroCuotas <= 12,
    'El número de cuotas debe estar entre 1 y 12');
  exigir(esFechaValida(fechaInicio), 'La fecha de inicio no es válida');

  return { cedula, nombre: nombre.trim(), valorEquipo, cuotaInicial, numeroCuotas, fechaInicio };
}

// "hoy" se puede pasar desde el test para que no dependa del calendario.
function validarPago(datos = {}, hoy = hoyEnColombia()) {
  const { monto, fechaPago, referencia } = datos;

  exigir(Number.isInteger(monto) && monto > 0, 'El monto debe ser un entero mayor que cero');
  exigir(esFechaValida(fechaPago), 'La fecha del pago no es válida');
  exigir(fechaPago <= hoy, 'La fecha del pago no puede ser futura');
  exigir(typeof referencia === 'string' && referencia.trim() && referencia.trim().length <= 50,
    'La referencia es obligatoria y admite hasta 50 caracteres');

  return { monto, fechaPago, referencia: referencia.trim() };
}

module.exports = { validarCredito, validarPago };