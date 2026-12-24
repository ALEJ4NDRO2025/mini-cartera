const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

module.exports = {
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    dateStrings: ['DATE'],
        password: process.env.DB_PASSWORD,
    dateStrings: ['DATE'],
    // Solo para desarrollo local: la conexión no sale de este equipo.
    allowPublicKeyRetrieval: true,
  },
  migrations: {
    directory: path.join(__dirname, 'migrations'),
  },
};


//encargado de modelar la base de datos, crear tablas y relaciones entre ellas.