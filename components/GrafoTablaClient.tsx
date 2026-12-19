'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';

export type RegistroTabla = {
  tipo: string;
  titulo: string;
  estado: string;
  fecha: string;
  registro?: string;
  href: string;
};

export default function GrafoTablaClient({
  registros,
  locale = 'es',
}: {
  registros: RegistroTabla[];
  locale?: 'es' | 'en';
}) {
  const en = locale === 'en';
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('todos');
  const [estado, setEstado] = useState('todos');

  const tipos = useMemo(
    () => [...new Set(registros.map((r) => r.tipo))].sort((a, b) => a.localeCompare(b)),
    [registros]
  );
  const estados = useMemo(
    () => [...new Set(registros.map((r) => r.estado).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [registros]
  );

  const filtrados = useMemo(() => {
    const qNorm = q
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return registros.filter((r) => {
      if (tipo !== 'todos' && r.tipo !== tipo) return false;
      if (estado !== 'todos' && r.estado !== estado) return false;
      if (qNorm) {
        const hay = `${r.titulo} ${r.tipo} ${r.estado} ${r.fecha}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
  }, [registros, q, tipo, estado]);

  const hayFiltros = Boolean(q.trim()) || tipo !== 'todos' || estado !== 'todos';

  return (
    <div>
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-gray-50 border border-gray-200 rounded-lg p-3">
        <div className="relative sm:col-span-6">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={en ? 'Filter by title, type, status, or year…' : 'Filtrar por título, tipo, estado o año…'}
            aria-label={en ? 'Filter map table' : 'Filtrar tabla del mapa'}
            className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-md text-sm text-gray-900 placeholder:text-gray-400"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label={en ? 'Clear search' : 'Limpiar búsqueda'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="sm:col-span-3">
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            aria-label={en ? 'Filter by type' : 'Filtrar por tipo'}
            className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-md text-xs text-gray-800"
          >
            <option value="todos">{en ? 'All types' : 'Todos los tipos'}</option>
            {tipos.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            aria-label={en ? 'Filter by status' : 'Filtrar por estado'}
            className="w-full px-2.5 py-2 bg-white border border-gray-200 rounded-md text-xs text-gray-800"
          >
            <option value="todos">{en ? 'All statuses' : 'Todos los estados'}</option>
            {estados.map((est) => (
              <option key={est} value={est}>
                {est}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
        <span>
          {en
            ? `Showing ${filtrados.length} of ${registros.length} records`
            : `Mostrando ${filtrados.length} de ${registros.length} registros`}
        </span>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              setQ('');
              setTipo('todos');
              setEstado('todos');
            }}
            className="text-cyan-700 hover:underline"
          >
            {en ? 'Clear filters' : 'Limpiar filtros'}
          </button>
        )}
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full text-sm">
          <caption className="sr-only">
            {en
              ? 'Records of the AI ecosystem in the Mexican state: type, title, status and date.'
              : 'Registros del ecosistema de IA en el Estado mexicano: tipo, título, estado y fecha.'}
          </caption>
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">{en ? 'Type' : 'Tipo'}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{en ? 'Record' : 'Registro'}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{en ? 'Status' : 'Estado'}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{en ? 'Reference date' : 'Fecha de referencia'}</th>
              <th scope="col" className="px-3 py-2 font-semibold">{en ? 'Added to catalog' : 'En el catálogo desde'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtrados.map((r, i) => (
              <tr key={`${r.href}-${i}`} className="hover:bg-gray-50">
                <td className="px-3 py-2 whitespace-nowrap text-gray-500">{r.tipo}</td>
                <td className="px-3 py-2">
                  <Link href={r.href} className="text-gray-900 hover:text-cyan-700 underline decoration-gray-300">
                    {r.titulo}
                  </Link>
                </td>
                <td className="px-3 py-2 whitespace-nowrap capitalize text-gray-600">{r.estado || '—'}</td>
                <td className="px-3 py-2 whitespace-nowrap font-mono text-xs text-gray-500">
                  {r.fecha ? <time dateTime={r.fecha}>{r.fecha}</time> : '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap font-mono text-xs text-gray-500">
                  {r.registro ? <time dateTime={r.registro}>{r.registro}</time> : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
