// Configura la conexión a MySQL y la carpeta de migraciones.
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
    // Las fechas llegan como texto para que la zona horaria no corra el día.
    dateStrings: ['DATE'],
    // Solo para desarrollo local: la conexión no sale de este equipo.
    allowPublicKeyRetrieval: true,
  },
  migrations: {
    directory: path.join(__dirname, 'migrations'),
  },
};
