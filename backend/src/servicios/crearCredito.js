const db = require('../db');
const { generarPlan } = require('../logica/planCuotas');
const { ErrorDeNegocio } = require('../errores');

const normalizar = (texto) => texto.trim().toLowerCase();

async function crearCredito({ cedula, nombre, valorEquipo, cuotaInicial, numeroCuotas, fechaInicio }) {
  // Cliente, crédito y cuotas se guardan juntos o no se guarda nada.
  return db.transaction(async (trx) => {
    let cliente = await trx('clientes').where({ cedula }).first();

    // Una cédula es de una sola persona: con otro nombre se rechaza.
    if (cliente && normalizar(cliente.nombre) !== normalizar(nombre)) {
      throw new ErrorDeNegocio(`Esa cédula ya está registrada a nombre de ${cliente.nombre}`, 409);
    }
    if (!cliente) {
      const [id] = await trx('clientes').insert({ cedula, nombre: nombre.trim() });
      cliente = { id };
    }

    const [creditoId] = await trx('creditos').insert({
      cliente_id: cliente.id,
      valor_equipo: valorEquipo,
      cuota_inicial: cuotaInicial,
      numero_cuotas: numeroCuotas,
      fecha_inicio: fechaInicio,
    });

    const plan = generarPlan({ valorEquipo, cuotaInicial, numeroCuotas, fechaInicio });
    await trx('cuotas').insert(
      plan.map((cuota) => ({
        credito_id: creditoId,
        numero: cuota.numero,
        fecha_vencimiento: cuota.fechaVencimiento,
        valor: cuota.valor,
      })),
    );
    return { creditoId, plan };
  });
}

module.exports = { crearCredito };