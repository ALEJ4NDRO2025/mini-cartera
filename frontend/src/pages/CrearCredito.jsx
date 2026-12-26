import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { crearCredito } from '../api.js';
import Campo from '../components/Campo.jsx';
import CampoDinero from '../components/CampoDinero.jsx';

export default function CrearCredito() {
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const navegar = useNavigate();

  async function guardar(evento) {
    evento.preventDefault(); // Evita que el navegador recargue la página.
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    setError('');
    setGuardando(true);

    try {
      // Las casillas entregan texto; el API espera números.
      const { creditoId } = await crearCredito({
        ...datos,
        valorEquipo: Number(datos.valorEquipo),
        cuotaInicial: Number(datos.cuotaInicial),
        numeroCuotas: Number(datos.numeroCuotas),
      });
      navegar(`/creditos/${creditoId}`);
    } catch (fallo) {
      setError(fallo.message);
      setGuardando(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-semibold">Crear crédito</h1>

      <form onSubmit={guardar} className="mt-6 space-y-5 rounded-lg border border-slate-200 bg-white p-6">
        <Campo etiqueta="Cédula" nombre="cedula" inputMode="numeric" maxLength={10} />
        <Campo etiqueta="Nombre del cliente" nombre="nombre" maxLength={120} />
        <CampoDinero etiqueta="Valor del equipo" nombre="valorEquipo" />
        <CampoDinero etiqueta="Cuota inicial" nombre="cuotaInicial" />
        <Campo etiqueta="Número de cuotas (1 a 12)" nombre="numeroCuotas" type="number" min="1" max="12" />
        <Campo etiqueta="Fecha de inicio" nombre="fechaInicio" type="date" />

        {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <button
          disabled={guardando}
          className="w-full rounded-md bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {guardando ? 'Guardando…' : 'Crear crédito'}
        </button>
      </form>
    </div>
  );
}