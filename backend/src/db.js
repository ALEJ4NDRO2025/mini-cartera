//abre la conexion

const knex = require('knex');
const configuracion = require('../knexfile');

module.exports = knex(configuracion);