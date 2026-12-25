const { validarCredito, validarPago } = require('../logica/validaciones');
const { crearCredito } = require('../servicios/crearCredito');
const { registrarPago } = require('../servicios/registrarPago');
const { ErrorDeNegocio } = require('../errores');

function leerCreditoId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ErrorDeNegocio('El crédito no existe', 404);
  return id;
}

async function crear(req, res) {
  const datos = validarCredito(req.body);
  res.status(201).json(await crearCredito(datos));
}

async function pagar(req, res) {
  const creditoId = leerCreditoId(req);
  const datos = validarPago(req.body);
  const resultado = await registrarPago({ creditoId, ...datos });
  // 201: pago nuevo. 200: ya estaba registrado (R7).
  res.status(resultado.yaRegistrado ? 200 : 201).json(resultado);
}

module.exports = { crear, pagar };