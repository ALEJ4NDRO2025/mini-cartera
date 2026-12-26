const formatoPesos = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
});

export const pesos = (valor) => formatoPesos.format(valor);

// '2027-02-28' pasa a '28/02/2027', sin usar Date para que no se corra el día.
export const fecha = (texto) => texto.split('-').reverse().join('/');