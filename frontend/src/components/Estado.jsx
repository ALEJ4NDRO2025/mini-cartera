const COLORES = {
  'al día': 'bg-green-100 text-green-800',
  'en mora': 'bg-red-100 text-red-800',
  terminado: 'bg-slate-200 text-slate-700',
  pagada: 'bg-green-100 text-green-800',
  vencida: 'bg-red-100 text-red-800',
  pendiente: 'bg-amber-100 text-amber-800',
};

export default function Estado({ valor }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${COLORES[valor]}`}>
      {valor}
    </span>
  );
}