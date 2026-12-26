const { Router } = require('express');
const controlador = require('../controllers/creditos.controlador');

const rutas = Router();

rutas.get('/', controlador.listar);          // A2: listar
rutas.post('/', controlador.crear);          // A1: crear
rutas.get('/:id', controlador.ver);          // A3: ver uno
rutas.post('/:id/pagos', controlador.pagar); // A4: registrar pago

module.exports = rutas;