export default function Campo({ etiqueta, nombre, ...propiedades }) {
  return (
    <div>
      <label htmlFor={nombre} className="block text-sm font-medium">{etiqueta}</label>
      <input
        id={nombre} name={nombre} required
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2"
        {...propiedades}
      />
    </div>
  );
}