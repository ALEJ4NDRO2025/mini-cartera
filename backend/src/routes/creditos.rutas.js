const { Router } = require('express');
const controlador = require('../controllers/creditos.controlador');

const rutas = Router();

rutas.post('/', controlador.crear);
rutas.post('/:id/pagos', controlador.pagar);

module.exports = rutas;