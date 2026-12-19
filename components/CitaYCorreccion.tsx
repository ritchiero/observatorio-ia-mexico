'use client';

import { useState } from 'react';
import { Copy, Check, Flag, BookOpen } from 'lucide-react';

interface CitaYCorreccionProps {
  titulo: string;
  ruta: string;
  folio?: string;
  fechaReferencia?: string;
  tipoRegistro: 'anuncio' | 'iniciativa' | 'caso' | 'hemeroteca' | 'informe' | 'recap';
  citaJuridica?: string;
  locale?: 'es' | 'en';
}

const BASE = 'https://www.observatorio-ia-mexico.com';

export default function CitaYCorreccion({
  titulo,
  ruta,
  folio,
  fechaReferencia,
  tipoRegistro,
  citaJuridica,
  locale = 'es',
}: CitaYCorreccionProps) {
  const [formato, setFormato] = useState<'web' | 'apa' | 'sjf'>(citaJuridica ? 'sjf' : 'web');
  const [copiado, setCopiado] = useState(false);

  const en = locale === 'en';
  const url = ruta.startsWith('http') ? ruta : `${BASE}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
  const hoy = new Date().toISOString().slice(0, 10);
  const anio = (fechaReferencia || hoy).slice(0, 4);
  const folioTxt = folio ? ` (${folio})` : '';

  const citaWeb = en
    ? `Observatorio IA México, "${titulo}"${folioTxt}, accessed ${hoy}, ${url}`
    : `Observatorio IA México, «${titulo}»${folioTxt}, consultado el ${hoy}, ${url}`;

  const citaApa = en
    ? `Observatorio IA México. (${anio}). ${titulo}${folio ? ` [File ${folio}]` : ''}. Retrieved ${hoy}, from ${url}`
    : `Observatorio IA México. (${anio}). ${titulo}${folio ? ` [Expediente ${folio}]` : ''}. Consultado el ${hoy}, en ${url}`;

  const textoActivo = formato === 'sjf' && citaJuridica
    ? `${citaJuridica} — Referencia del Observatorio IA México${folioTxt}: ${url}`
    : formato === 'apa'
    ? citaApa
    : citaWeb;

  const issueTitle = en
    ? `[Update/Correction] ${folio ? `${folio} · ` : ''}${titulo.slice(0, 80)}`
    : `[Actualización/Corrección] ${folio ? `${folio} · ` : ''}${titulo.slice(0, 80)}`;
  const issueBody = en
    ? `**Record:** ${titulo}\n**Type:** ${tipoRegistro}\n${folio ? `**File No.:** ${folio}\n` : ''}**URL:** ${url}\n\n### Suggested update or correction\nDescribe what changed or needs correction:\n\n### Primary / public source URL\nPaste the official or public source URL:\n`
    : `**Ficha:** ${titulo}\n**Tipo:** ${tipoRegistro}\n${folio ? `**Folio:** ${folio}\n` : ''}**URL:** ${url}\n\n### Actualización o corrección sugerida\nDescribe qué cambió o debe corregirse:\n\n### Fuente oficial o pública verificable\nPega la URL de la fuente:\n`;

  const issueUrl = `https://github.com/ritchiero/observatorio-ia-mexico/issues/new?title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(textoActivo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      // Fallback silencioso si el navegador bloquea clipboard
    }
  };

  return (
    <section
      aria-label={en ? 'Citation and corrections' : 'Cómo citar y reportar correcciones'}
      className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6 print:border-slate-300"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-blue-700" />
          <h2 className="font-sans-tech text-sm font-semibold uppercase tracking-wider text-slate-800">
            {en ? 'Cite this record' : 'Cómo citar esta ficha'}
          </h2>
          {folio && (
            <span className="rounded bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] text-slate-700">
              {folio}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          {citaJuridica && (
            <button
              type="button"
              onClick={() => setFormato('sjf')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                formato === 'sjf' ? 'bg-blue-700 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {en ? 'Legal / SJF' : 'Jurídica / SJF'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setFormato('web')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              formato === 'web' ? 'bg-blue-700 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {en ? 'Journalistic / Web' : 'Periodística / Web'}
          </button>
          <button
            type="button"
            onClick={() => setFormato('apa')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              formato === 'apa' ? 'bg-blue-700 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            APA
          </button>
        </div>
      </div>

      <p className="mt-3 rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-700 break-words select-all">
        {textoActivo}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={copiar}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
        >
          {copiado ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copiado ? (en ? 'Citation copied' : 'Cita copiada') : (en ? 'Copy citation' : 'Copiar cita')}
        </button>

        <a
          href={issueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-blue-700 underline underline-offset-4"
        >
          <Flag className="h-3.5 w-3.5" />
          {en ? 'Report an update or correction with source ↗' : 'Reportar actualización o corrección con fuente ↗'}
        </a>
      </div>
    </section>
  );
}
