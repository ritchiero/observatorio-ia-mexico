import type { ReactNode } from 'react';

interface Props {
  kind: string;
  title: string;
  summary?: string;
  fallback: string;
  statusTitle: string;
  status: string | ReactNode;
  context: ReactNode;
  visual?: ReactNode;
}

export default function DetalleEnBreve({ kind, title, summary, fallback, statusTitle, status, context, visual }: Props) {
  return (
    <section aria-label={kind} className="grid gap-6 border-y border-slate-200 bg-white px-4 py-6 sm:px-6 sm:py-7 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:items-start">
      <div className="min-w-0">
        <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-800">{kind}</p>
        <h2 className="mb-3 font-serif text-2xl text-slate-950">{title}</h2>
        <p className="whitespace-pre-line break-words text-base leading-relaxed text-slate-700">{summary?.trim() || fallback}</p>
        {visual && <div className="mt-5 max-w-[15rem]">{visual}</div>}
      </div>
      <div className="min-w-0 border-t border-slate-200 pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
        <h2 className="mb-3 font-serif text-xl text-slate-950">{statusTitle}</h2>
        <div className="break-words text-base font-semibold text-slate-900">{status}</div>
        <div className="mt-2 break-words text-sm leading-relaxed text-slate-700">{context}</div>
      </div>
    </section>
  );
}

export function hrefDeFuente(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
