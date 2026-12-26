const db = require('../db');
const { obtenerCuotas } = require('./registrarPago');
const { calcularSaldo } = require('../logica/pagos');
const { calcularEstadoCuota, calcularEstadoCredito } = require('../logica/estados');
const { hoyEnColombia } = require('../logica/fechas');
const { ErrorDeNegocio } = require('../errores');

function buscarCreditos() {
  return db('creditos as cr')
    .join('clientes as cl', 'cl.id', 'cr.cliente_id')
    .select('cr.id', 'cl.cedula', 'cl.nombre as cliente',
      'cr.valor_equipo as valorEquipo', 'cr.cuota_inicial as cuotaInicial',
      'cr.numero_cuotas as numeroCuotas', 'cr.fecha_inicio as fechaInicio');
}

// A2: lista con saldo y estado. La cédula es opcional.
async function listarCreditos(cedula) {
  const consulta = buscarCreditos().orderBy('cr.id', 'desc');
  if (cedula) consulta.where('cl.cedula', 'like', `${cedula}%`);
  const creditos = await consulta;

  // Una sola consulta para las cuotas de todos, en vez de una por crédito.
  const todas = await obtenerCuotas(db, creditos.map((credito) => credito.id));
  const hoy = hoyEnColombia();

  return creditos.map(({ id, cedula: documento, cliente }) => {
    const cuotas = todas.filter((cuota) => cuota.creditoId === id);
    return {
      id, cedula: documento, cliente,
      saldo: calcularSaldo(cuotas),
      estado: calcularEstadoCredito(cuotas, hoy),
    };
  });
}

// A3: un crédito con su plan de cuotas y sus pagos.
async function verCredito(id) {
  const credito = await buscarCreditos().where('cr.id', id).first();
  if (!credito) throw new ErrorDeNegocio('El crédito no existe', 404);

  const cuotas = await obtenerCuotas(db, [id]);
  const pagos = await db('pagos').where({ credito_id: id }).orderBy('id')
    .select('id', 'monto', 'fecha_pago as fechaPago', 'referencia');
  const hoy = hoyEnColombia();

  return {
    ...credito,
    saldo: calcularSaldo(cuotas),
    estado: calcularEstadoCredito(cuotas, hoy),
    cuotas: cuotas.map((cuota) => ({
      numero: cuota.numero,
      fechaVencimiento: cuota.fechaVencimiento,
      valor: cuota.valor,
      pagado: cuota.pagado,
      estado: calcularEstadoCuota(cuota, hoy),
    })),
    pagos,
  };
}

module.exports = { listarCreditos, verCredito };