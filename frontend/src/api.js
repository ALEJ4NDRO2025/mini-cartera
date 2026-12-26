// Hace la petición y convierte los errores del API en mensajes para la pantalla.
async function pedir(ruta, opciones) {
  const respuesta = await fetch(`/api${ruta}`, opciones).catch(() => null);
  const datos = await respuesta?.json().catch(() => null);
  if (!respuesta?.ok) throw new Error(datos?.error ?? 'No se pudo conectar con el servidor');
  return datos;
}

const enviar = (ruta, datos) =>
  pedir(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

export const listarCreditos = (cedula) => pedir(`/creditos?cedula=${cedula}`);
export const verCredito = (id) => pedir(`/creditos/${id}`);
export const crearCredito = (datos) => enviar('/creditos', datos);
export const registrarPago = (id, datos) => enviar(`/creditos/${id}/pagos`, datos);