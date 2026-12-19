import { ZONA_FECHAS } from '@/lib/utils';

export type NivelRevisionTipo = 'editorial' | 'humano' | 'verificado_ia' | 'revision' | 'automatizado' | 'pendiente';

interface NivelRevisionBadgeProps {
  nivel: NivelRevisionTipo;
  fechaActualizacion?: string | Date | { _seconds?: number; seconds?: number } | null;
  locale?: 'es' | 'en';
}

function parseFecha(v: NivelRevisionBadgeProps['fechaActualizacion']): Date | null {
  if (!v) return null;
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v : null;
  if (typeof v === 'string') {
    const d = new Date(v);
    return Number.isFinite(d.getTime()) ? d : null;
  }
  if (typeof v === 'object') {
    const s = typeof v._seconds === 'number' ? v._seconds : typeof v.seconds === 'number' ? v.seconds : null;
    if (s !== null) return new Date(s * 1000);
  }
  return null;
}

const COPY: Record<NivelRevisionTipo, { es: string; en: string; descEs: string; descEn: string; cls: string }> = {
  editorial: {
    es: 'Eje B · Revisión editorial',
    en: 'Axis B · Editorial review',
    descEs: 'Registro curado y contrastado contra fuente primaria por el equipo editorial.',
    descEn: 'Curated and checked against primary sources by the editorial team.',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  humano: {
    es: 'Eje B · Auditoría humana',
    en: 'Axis B · Human audit',
    descEs: 'Verificado manualmente con fuente primaria.',
    descEn: 'Manually verified against a primary source.',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  verificado_ia: {
    es: 'Eje B · Revisión asistida por IA',
    en: 'Axis B · AI-assisted review',
    descEs: 'Contrastado automáticamente por agente de verificación; sujeto a auditoría humana continua.',
    descEn: 'Checked by an automated verification agent; subject to ongoing human review.',
    cls: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  revision: {
    es: 'Eje B · En revisión editorial',
    en: 'Axis B · Under editorial review',
    descEs: 'Ficha marcada para validación documental adicional.',
    descEn: 'Record flagged for additional documentary validation.',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  automatizado: {
    es: 'Eje B · Registro automatizado',
    en: 'Axis B · Automated record',
    descEs: 'Capturado automáticamente desde fuente pública; auditoría humana pendiente.',
    descEn: 'Captured automatically from a public source; human audit pending.',
    cls: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  pendiente: {
    es: 'Eje B · Verificación pendiente',
    en: 'Axis B · Audit pending',
    descEs: 'Registrado con fuente citada; pendiente de auditoría humana.',
    descEn: 'Recorded with cited source; awaiting human audit.',
    cls: 'bg-slate-100 text-slate-700 border-slate-300',
  },
};

export default function NivelRevisionBadge({
  nivel,
  fechaActualizacion,
  locale = 'es',
}: NivelRevisionBadgeProps) {
  const info = COPY[nivel] || COPY.pendiente;
  const fecha = parseFecha(fechaActualizacion);
  const fechaTxt = fecha
    ? fecha.toLocaleDateString(locale === 'en' ? 'en-US' : 'es-MX', {
        timeZone: ZONA_FECHAS,
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <span
      title={locale === 'en' ? info.descEn : info.descEs}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium font-sans-tech whitespace-nowrap ${info.cls}`}
    >
      <span>{locale === 'en' ? info.en : info.es}</span>
      {fechaTxt && (
        <span className="opacity-75 font-mono text-[11px]">
          · {locale === 'en' ? 'Updated' : 'Rev.'} {fechaTxt}
        </span>
      )}
    </span>
  );
}
