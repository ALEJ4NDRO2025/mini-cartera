const { validarCredito, validarPago } = require('../logica/validaciones');
const { crearCredito } = require('../servicios/crearCredito');
const { registrarPago } = require('../servicios/registrarPago');
const { listarCreditos, verCredito } = require('../servicios/consultarCreditos');
const { ErrorDeNegocio } = require('../errores');

// El id llega como texto en la dirección: /creditos/1
function leerCreditoId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new ErrorDeNegocio('El crédito no existe', 404);
  return id;
}

// A1: POST /creditos
async function crear(req, res) {
  const datos = validarCredito(req.body);
  res.status(201).json(await crearCredito(datos));
}

// A4: POST /creditos/:id/pagos
async function pagar(req, res) {
  const creditoId = leerCreditoId(req);
  const datos = validarPago(req.body);
  const resultado = await registrarPago({ creditoId, ...datos });
  // 201: pago nuevo. 200: ya estaba registrado (R7).
  res.status(resultado.yaRegistrado ? 200 : 201).json(resultado);
}

// A2: GET /creditos o GET /creditos?cedula=1075
async function listar(req, res) {
  const { cedula } = req.query;
  if (cedula && !/^\d{1,10}$/.test(cedula)) {
    throw new ErrorDeNegocio('La cédula de búsqueda solo admite dígitos');
  }
  res.json(await listarCreditos(cedula));
}

// A3: GET /creditos/:id
async function ver(req, res) {
  res.json(await verCredito(leerCreditoId(req)));
}

module.exports = { crear, pagar, listar, ver };