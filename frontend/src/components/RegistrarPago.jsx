import { useState } from 'react';
import { registrarPago } from '../api.js';
import { pesos } from '../formato.js';
import Campo from './Campo.jsx';
import CampoDinero from './CampoDinero.jsx';

export default function RegistrarPago({ creditoId, alRegistrar }) {
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [version, setVersion] = useState(0); // Al cambiar, el formulario se limpia.

  async function pagar(evento) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    setError('');
    setResultado(null);
    setEnviando(true);

    try {
      setResultado(await registrarPago(creditoId, { ...datos, monto: Number(datos.monto) }));
      setVersion((actual) => actual + 1);
      await alRegistrar(); // Vuelve a pedir el crédito para ver el saldo nuevo.
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Registrar pago</h2>

      <form key={version} onSubmit={pagar} className="mt-4 grid gap-4 sm:grid-cols-3">
        <CampoDinero etiqueta="Monto" nombre="monto" />
        <Campo etiqueta="Fecha del pago" nombre="fechaPago" type="date" />
        <Campo etiqueta="Referencia" nombre="referencia" maxLength={50} />
        <button
          disabled={enviando}
          className="rounded-md bg-blue-700 px-4 py-2.5 font-medium text-white hover:bg-blue-800 disabled:opacity-60 sm:col-span-3"
        >
          {enviando ? 'Registrando…' : 'Registrar pago'}
        </button>
      </form>

      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {resultado && (
        <div role="status" className="mt-4 rounded-md bg-green-50 p-4 text-sm text-green-900">
          <p className="font-medium">
            {resultado.yaRegistrado
              ? 'Este pago ya estaba registrado. No se duplicó.'
              : 'Pago registrado. Se aplicó así:'}
          </p>
          <ul className="mt-2 space-y-1">
            {resultado.aplicaciones.map((aplicacion) => (
              <li key={aplicacion.cuotaId}>
                Cuota {aplicacion.numero}: {pesos(aplicacion.montoAplicado)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
