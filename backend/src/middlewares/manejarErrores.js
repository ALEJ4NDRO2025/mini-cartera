const { ErrorDeNegocio } = require('../errores');

// Convierte los errores en respuestas JSON. Express lo reconoce por sus 4 parámetros.
function manejarErrores(error, req, res, next) {
  if (error instanceof ErrorDeNegocio) {
    return res.status(error.estado).json({ error: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }
  // Lo inesperado se registra aquí, sin mostrar detalles internos al usuario.
  console.error(error);
  return res.status(500).json({ error: 'Ocurrió un error inesperado' });
}

module.exports = { manejarErrores };