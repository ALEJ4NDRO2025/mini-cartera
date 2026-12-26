import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { verCredito } from '../api.js';
import { fecha, pesos } from '../formato.js';
import Estado from '../components/Estado.jsx';
import RegistrarPago from '../components/RegistrarPago.jsx';

// Bloques grises con la forma de la pantalla mientras llegan los datos.
function DetalleCargando() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Cargando">
      <div className="h-8 w-56 rounded bg-slate-200" />
      <div className="h-24 rounded-lg bg-slate-200" />
      <div className="h-44 rounded-lg bg-slate-200" />
      <div className="h-72 rounded-lg bg-slate-200" />
    </div>
  );
}

function Dato({ titulo, children }) {
  return (
    <div>
      <dt className="text-sm text-slate-500">{titulo}</dt>
      <dd className="mt-1 font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

function Tabla({ titulo, columnas, children }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm tabular-nums">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              {columnas.map((columna) => (
                <th key={columna} className="px-4 py-3 font-medium">{columna}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">{children}</tbody>
        </table>
      </div>
    </section>
  );
}

export default function DetalleCredito() {
  const { id } = useParams(); // El número que viene en la dirección.
  const [credito, setCredito] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setCredito(await verCredito(id));
      setError('');
    } catch (fallo) {
      setError(fallo.message);
    }
  }, [id]);

  useEffect(() => { cargar(); }, [cargar]);

  if (error) return <p role="alert" className="rounded-md bg-red-50 p-4 text-red-800">{error}</p>;
  if (!credito) return <DetalleCargando />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{credito.cliente}</h1>
        <Estado valor={credito.estado} />
      </div>

      <dl className="grid grid-cols-2 gap-6 rounded-lg border border-slate-200 bg-white p-6 sm:grid-cols-5">
        <Dato titulo="Saldo pendiente">{pesos(credito.saldo)}</Dato>
        <Dato titulo="Cédula">{credito.cedula}</Dato>
        <Dato titulo="Valor del equipo">{pesos(credito.valorEquipo)}</Dato>
        <Dato titulo="Cuota inicial">{pesos(credito.cuotaInicial)}</Dato>
        <Dato titulo="Fecha de inicio">{fecha(credito.fechaInicio)}</Dato>
      </dl>

      <RegistrarPago creditoId={credito.id} alRegistrar={cargar} />

      <Tabla titulo="Plan de cuotas" columnas={['Cuota', 'Vence', 'Valor', 'Pagado', 'Estado']}>
        {credito.cuotas.map((cuota) => (
          <tr key={cuota.numero}>
            <td className="px-4 py-3">{cuota.numero}</td>
            <td className="px-4 py-3">{fecha(cuota.fechaVencimiento)}</td>
            <td className="px-4 py-3">{pesos(cuota.valor)}</td>
            <td className="px-4 py-3">{pesos(cuota.pagado)}</td>
            <td className="px-4 py-3"><Estado valor={cuota.estado} /></td>
          </tr>
        ))}
      </Tabla>

      <Tabla titulo="Pagos recibidos" columnas={['Fecha', 'Referencia', 'Monto']}>
        {credito.pagos.length === 0 && (
          <tr><td colSpan={3} className="p-6 text-center text-slate-500">Todavía no hay pagos.</td></tr>
        )}
        {credito.pagos.map((pago) => (
          <tr key={pago.id}>
            <td className="px-4 py-3">{fecha(pago.fechaPago)}</td>
            <td className="px-4 py-3">{pago.referencia}</td>
            <td className="px-4 py-3">{pesos(pago.monto)}</td>
          </tr>
        ))}
      </Tabla>
    </div>
  );
}
