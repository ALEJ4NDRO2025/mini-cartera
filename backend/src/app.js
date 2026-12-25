const express = require('express');
const rutasCreditos = require('./routes/creditos.rutas');
const { manejarErrores } = require('./middlewares/manejarErrores');

const app = express();

app.use(express.json());
app.use('/creditos', rutasCreditos);
app.use(manejarErrores); // Siempre de último.

module.exports = app;