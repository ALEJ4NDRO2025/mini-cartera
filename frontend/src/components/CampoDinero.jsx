import { useState } from 'react';

const formato = new Intl.NumberFormat('es-CO', { useGrouping: 'always' });

// Muestra 1.200.000, pero envía 1200000.
export default function CampoDinero({ etiqueta, nombre }) {
  const [digitos, setDigitos] = useState('');

  function escribir(evento) {
    // Quita todo lo que no sea número y permite hasta 9 cifras.
    setDigitos(evento.target.value.replace(/\D/g, '').slice(0, 9));
  }

  return (
    <div>
      <label htmlFor={nombre} className="block text-sm font-medium">{etiqueta}</label>
      <div className="relative mt-1">
        <span className="absolute left-3 top-2 text-slate-500">$</span>
        <input
          id={nombre} required inputMode="numeric" autoComplete="off"
          value={digitos && formato.format(digitos)}
          onChange={escribir}
          className="w-full rounded-md border border-slate-300 bg-white py-2 pl-7 pr-3 tabular-nums"
        />
      </div>
      {/* Esta casilla oculta es la que lee el formulario, sin puntos. */}
      <input type="hidden" name={nombre} value={digitos} />
    </div>
  );
}
