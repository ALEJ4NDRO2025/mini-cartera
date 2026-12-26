import { Link, Route, Routes } from 'react-router-dom';
import ListaCreditos from './pages/ListaCreditos.jsx';
import CrearCredito from './pages/CrearCredito.jsx';
import DetalleCredito from './pages/DetalleCredito.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-semibold">Mini cartera</Link>
          <Link to="/nuevo" className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
            Crear crédito
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<ListaCreditos />} />
          <Route path="/nuevo" element={<CrearCredito />} />
          <Route path="/creditos/:id" element={<DetalleCredito />} />
        </Routes>
      </main>
    </div>
  );
}