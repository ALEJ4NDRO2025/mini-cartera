const db = require('../db');
const {repartirPago} = require('../logica/pagos');
const {ErrorDeNegocio} = require ('../errores');

// Cuotas de uno o varios créditos, con lo que lleva pagado cada una.
async function obtenerCuotas(conexion, creditoIds) {
  const filas = await conexion('cuotas as c')
    .leftJoin('pago_cuota as pc', 'pc.cuota_id', 'c.id')
    .whereIn('c.credito_id', creditoIds)
    .groupBy('c.id', 'c.credito_id', 'c.numero', 'c.fecha_vencimiento', 'c.valor')
    .orderBy(['c.credito_id', 'c.numero'])
    .select('c.id', 'c.credito_id as creditoId', 'c.numero',
      'c.fecha_vencimiento as fechaVencimiento', 'c.valor')
    .sum({ pagado: 'pc.monto_aplicado' });

  // MySQL devuelve las sumas como texto, o null si no hay pagos.
  return filas.map((fila) => ({ ...fila, pagado: Number(fila.pagado) }));
}

// A qué cuotas se aplicó un pago.
function obtenerAplicaciones(conexion, pagoId) {
  return conexion('pago_cuota as pc')
    .join('cuotas as c', 'c.id', 'pc.cuota_id')
    .where('pc.pago_id', pagoId)
    .orderBy('c.numero')
    .select('c.id as cuotaId', 'c.numero', 'pc.monto_aplicado as montoAplicado');
}

async function registrarPago({ creditoId, monto, fechaPago, referencia }) {
  try {
    // Todo o nada: si algo falla, no se guarda nada (R6).
    return await db.transaction(async (trx) => {
      // Bloquea el crédito para que dos pagos a la vez no usen el mismo saldo.
      const credito = await trx('creditos').where({ id: creditoId }).forUpdate().first();
      if (!credito) throw new ErrorDeNegocio('El crédito no existe', 404);

      // Referencia repetida: se devuelve el pago que ya estaba (R7).
      const existente = await trx('pagos').where({ referencia }).first();
      if (existente) {
        if (existente.credito_id !== credito.id || existente.monto !== monto) {
          throw new ErrorDeNegocio('Esa referencia ya se usó en otro pago', 409);
        }
        const aplicaciones = await obtenerAplicaciones(trx, existente.id);
        return { pagoId: existente.id, yaRegistrado: true, aplicaciones };
      }

      const cuotas = await obtenerCuotas(trx, [credito.id]);
      const aplicaciones = repartirPago(cuotas, monto);

      const [pagoId] = await trx('pagos').insert({
        credito_id: credito.id,
        monto,
        fecha_pago: fechaPago,
        referencia,
      });
      await trx('pago_cuota').insert(
        aplicaciones.map((a) => ({
          pago_id: pagoId,
          cuota_id: a.cuotaId,
          monto_aplicado: a.montoAplicado,
        })),
      );
      return { pagoId, yaRegistrado: false, aplicaciones };
    });
  } catch (error) {
    // Última defensa: la referencia única de la base.
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ErrorDeNegocio('Esa referencia ya se usó en otro pago', 409);
    }
    throw error;
  }
}

module.exports = { registrarPago, obtenerCuotas };