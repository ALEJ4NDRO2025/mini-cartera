import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listarCreditos } from '../api.js';
import { pesos } from '../formato.js';
import Estado from '../components/Estado.jsx';

// Filas grises con la forma de la tabla mientras llegan los datos.
function FilasCargando() {
  return [1, 2, 3, 4].map((fila) => (
    <tr key={fila} className="animate-pulse">
      {[1, 2, 3, 4].map((celda) => (
        <td key={celda} className="px-4 py-4">
          <div className="h-4 rounded bg-slate-200" />
        </td>
      ))}
    </tr>
  ));
}

export default function ListaCreditos() {
  const [cedula, setCedula] = useState('');
  const [creditos, setCreditos] = useState(null); // null: todavía cargando
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;
    // Espera 300 ms para no pedir datos con cada tecla.
    const espera = setTimeout(async () => {
      try {
        const datos = await listarCreditos(cedula);
        if (vigente) { setCreditos(datos); setError(''); }
      } catch (fallo) {
        if (vigente) setError(fallo.message);
      }
    }, 300);
    return () => { vigente = false; clearTimeout(espera); };
  }, [cedula]);

  return (
    <>
      <h1 className="text-2xl font-semibold">Créditos</h1>

      <label htmlFor="cedula" className="mt-6 block text-sm font-medium">Buscar por cédula</label>
      <input
        id="cedula" inputMode="numeric" maxLength={10} value={cedula}
        onChange={(evento) => setCedula(evento.target.value.replace(/\D/g, ''))}
        className="mt-1 w-full max-w-xs rounded-md border border-slate-300 bg-white px-3 py-2"
      />

      {error && <p role="alert" className="mt-6 rounded-md bg-red-50 p-4 text-red-800">{error}</p>}

      {!error && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Cédula</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 text-right font-medium">Saldo pendiente</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {creditos === null && <FilasCargando />}
              {creditos?.map((credito) => (
                <tr key={credito.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 tabular-nums">{credito.cedula}</td>
                  <td className="px-4 py-3">
                    <Link to={`/creditos/${credito.id}`} className="font-medium text-blue-700 hover:underline">
                      {credito.cliente}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{pesos(credito.saldo)}</td>
                  <td className="px-4 py-3"><Estado valor={credito.estado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {creditos?.length === 0 && (
            <p className="p-8 text-center text-slate-500">No hay créditos para mostrar.</p>
          )}
        </div>
      )}
    </>
  );
}