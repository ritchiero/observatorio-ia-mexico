'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Printer, Download, ArrowUpRight } from 'lucide-react';
import CitaYCorreccion from '@/components/CitaYCorreccion';

interface Indice {
  generatedAt: string;
  tracker: {
    totalAnuncios: number;
    porPoder: Record<string, number>;
    ejecutivo: {
      n: number;
      indiceCumplimiento: number;
      vencidas: number;
      porStatus: Record<string, number>;
      porDependencia: { dependencia: string; n: number; score: number }[];
    };
  };
  legislacion: {
    total: number;
    leyVigente: number;
    porStatus: Record<string, number>;
    enfoque: { integral: number; ajuste: number; otro: number };
    ajustesPorLey: { k: string; v: number }[];
    porCamara: { k: string; v: number }[];
    porAnio: Record<string, number>;
    porTema: { k: string; v: number }[];
  };
  estatal: { federal: number; totalEstatal: number; porEstado: { estado: string; n: number }[] };
  casos: { total: number; conCriterio: number; porMateria: Record<string, number>; porTribunal: Record<string, number> };
  confianza: { oficialPct: { anuncios: number; iniciativas: number; casos: number }; sinFuente: number };
}

const C = {
  ink: '#0B1220',
  body: '#3B475C',
  mute: '#6B7689',
  cyan: '#0E94C0',
  blue: '#2855E0',
  green: '#0E9E63',
  teal: '#0D9488',
  red: '#DC2626',
  amber: '#C77E12',
  slate: '#475569',
  purple: '#7C3AED',
  line: '#E5E9F2',
};

function Bar({
  label,
  value,
  max,
  color = C.blue,
  suffix = '',
  href,
}: {
  label: string;
  value: number;
  max: number;
  color?: string;
  suffix?: string;
  href?: string;
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  const inner = (
    <div style={{ margin: '7px 0' }} className={href ? 'group' : ''}>
      <div className="flex justify-between gap-2" style={{ fontSize: 12.5, color: C.body, marginBottom: 3 }}>
        <span className={`font-sans-tech ${href ? 'group-hover:text-blue-700 group-hover:underline' : ''}`}>
          {label}
          {href && <ArrowUpRight size={11} className="inline ml-1 opacity-50 group-hover:opacity-100" />}
        </span>
        <span className="font-mono shrink-0" style={{ color: C.ink, fontWeight: 600 }}>
          {value}
          {suffix}
        </span>
      </div>
      <div style={{ height: 8, background: '#EEF1F7', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: color, borderRadius: 999 }} />
      </div>
    </div>
  );
  return href ? <Link href={href} className="block">{inner}</Link> : inner;
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section style={{ maxWidth: 920, margin: '0 auto', padding: '32px 20px', borderTop: `1px solid ${C.line}` }}>
      <div className="font-mono uppercase" style={{ fontSize: 11, letterSpacing: '0.22em', color: C.cyan, fontWeight: 600 }}>
        {eyebrow}
      </div>
      <h2
        className="font-serif-display"
        style={{ fontSize: 'clamp(24px,4vw,34px)', color: C.ink, margin: '8px 0 18px', fontWeight: 500, letterSpacing: '-0.02em' }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ border: `1px solid ${C.line}`, background: '#fff', borderRadius: 14, padding: 18 }}>
      {children}
    </div>
  );
}

const PODER_ES: Record<string, string> = {
  ejecutivo: 'Poder Ejecutivo',
  legislativo: 'Poder Legislativo',
  judicial: 'Poder Judicial',
  academia: 'Academia y universidades públicas',
  privado: 'Sector privado / alianzas',
};

export default function Informe2026() {
  const [d, setD] = useState<Indice | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetch('/api/indice')
      .then((r) => r.json())
      .then((j) => {
        if (j.error) setErr(true);
        else setD(j);
      })
      .catch(() => setErr(true));
  }, []);

  if (err) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 font-sans-tech">
        No se pudo cargar el índice.
      </div>
    );
  }
  if (!d) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400 font-sans-tech">
        Calculando el índice…
      </div>
    );
  }

  const t = d.tracker;
  const l = d.legislacion;
  const e = d.estatal;
  const ca = d.casos;
  const cf = d.confianza;
  const op = t.ejecutivo.porStatus;
  const aniosMax = Math.max(1, ...Object.values(l.porAnio));
  const estadoMax = Math.max(1, ...e.porEstado.map((x) => x.n));
  const temaMax = Math.max(1, ...l.porTema.map((x) => x.v));
  const camaraMax = Math.max(1, ...(l.porCamara || []).map((x) => x.v));
  const ajusteMax = Math.max(1, ...(l.ajustesPorLey || []).map((x) => x.v));
  const poderEntries = Object.entries(t.porPoder || {}).sort((a, b) => b[1] - a[1]);
  const poderMax = Math.max(1, ...poderEntries.map(([, v]) => v));
  const legStatusEntries = Object.entries(l.porStatus || {}).sort((a, b) => b[1] - a[1]);
  const legStatusMax = Math.max(1, ...legStatusEntries.map(([, v]) => v));
  const tribunalesTop = Object.entries(ca.porTribunal || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const tribunalMax = Math.max(1, ...tribunalesTop.map(([, v]) => v));
  const pctFederal = Math.round((100 * e.federal) / Math.max(1, e.federal + e.totalEstatal));
  const pctCriterio = Math.round((100 * ca.conCriterio) / Math.max(1, ca.total));
  const topTema = l.porTema[0];
  const topAjuste = (l.ajustesPorLey || [])[0];

  return (
    <div className="min-h-screen print:bg-white" style={{ background: '#F8FAFC' }}>
      {/* PORTADA */}
      <header style={{ maxWidth: 920, margin: '0 auto', padding: '48px 20px 8px', textAlign: 'center' }}>
        <div className="font-mono uppercase" style={{ fontSize: 12, letterSpacing: '0.26em', color: C.cyan, fontWeight: 600 }}>
          Observatorio · Informe anual vivo
        </div>
        <h1
          className="font-serif-display"
          style={{ fontSize: 'clamp(32px,6vw,56px)', color: C.ink, margin: '14px 0 6px', fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.05 }}
        >
          Índice de IA en el<br />
          Estado Mexicano <em style={{ color: C.cyan, fontStyle: 'italic' }}>2026</em>
        </h1>
        <p className="font-serif-display" style={{ color: C.body, fontSize: 17, maxWidth: 620, margin: '10px auto 0' }}>
          Qué prometió el Estado, qué legisló y qué resolvieron los tribunales sobre inteligencia artificial — con fuentes verificables y datos abiertos.
        </p>
        <p className="font-mono" style={{ fontSize: 11, color: C.mute, marginTop: 12 }}>
          Corte en vivo · {new Date(d.generatedAt).toLocaleDateString('es-MX')} · {t.totalAnuncios} anuncios · {l.total} iniciativas · {ca.total} casos
        </p>

        {/* Acciones: imprimir / PDF + datos abiertos */}
        <div className="mt-5 flex flex-wrap justify-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-sans-tech font-medium hover:bg-slate-800"
          >
            <Printer size={14} />
            Imprimir / Guardar PDF
          </button>
          <a
            href="/api/indice"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400"
          >
            <Download size={13} />
            Índice JSON
          </a>
          <a
            href="/api/export?coleccion=iniciativas"
            download
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400"
          >
            <Download size={13} />
            Iniciativas CSV
          </a>
          <a
            href="/api/export?coleccion=casos&formato=json"
            download
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400"
          >
            <Download size={13} />
            Casos JSON
          </a>
        </div>
      </header>

      {/* Top takeaways */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '18px 20px' }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { n: `${t.ejecutivo.indiceCumplimiento}/100`, l: 'Índice de cumplimiento del Ejecutivo', sub: `${t.ejecutivo.n} compromisos federales`, col: C.cyan, href: '/#tracker' },
          {
            n: `${l.leyVigente}`,
            l: `de ${l.total} iniciativas publicadas / vigentes`,
            sub: (l.porStatus?.aprobada || 0) > 0 ? `+ ${l.porStatus.aprobada} con estatus «aprobada»` : undefined,
            col: C.green,
            href: '/legislacion?status=publicada',
          },
          { n: `${pctFederal}%`, l: 'de la legislación es federal', sub: `${e.federal} federales · ${e.totalEstatal} estatales`, col: C.blue, href: '/legislacion?entidad=Federal' },
          { n: `${ca.conCriterio}/${ca.total}`, l: `casos judiciales con criterio (${pctCriterio}%)`, sub: 'Ver criterios y tesis SJF', col: C.purple, href: '/casos-ia?criterio=con_criterio' },
        ].map((s, i) => (
          <Link
            key={i}
            href={s.href}
            className="block hover:border-blue-300 transition-colors"
            style={{ border: `1px solid ${C.line}`, background: '#fff', borderRadius: 14, padding: 16 }}
          >
            <div className="font-serif-display" style={{ fontSize: 30, fontWeight: 600, color: s.col, lineHeight: 1 }}>
              {s.n}
            </div>
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 6 }}>
              {s.l}
            </div>
            {s.sub && (
              <div className="font-sans-tech" style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>
                {s.sub}
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Síntesis ejecutiva computada */}
      <div style={{ maxWidth: 920, margin: '0 auto', padding: '4px 20px 20px' }}>
        <Card>
          <h2 className="font-mono uppercase text-[11px] tracking-widest text-slate-500 font-semibold mb-3">
            Hallazgos ejecutivos del corte en vivo
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 font-sans-tech leading-relaxed list-disc pl-5">
            <li>
              <strong>Brecha entre promesa y operación:</strong> el Ejecutivo registra {t.ejecutivo.n} compromisos (de {t.totalAnuncios} anuncios en todo el aparato público) con un índice ponderado de <strong>{t.ejecutivo.indiceCumplimiento}/100</strong> y {t.ejecutivo.vencidas} compromiso(s) con fecha vencida sin operar.
            </li>
            <li>
              <strong>Legislación fragmentada y federalizada:</strong> {pctFederal}% de las {l.total} iniciativas son federales; predominan reformas parciales ({l.enfoque.ajuste}) frente a leyes integrales ({l.enfoque.integral}), y solo <strong>{l.leyVigente}</strong> tienen estatus «publicada/vigente»{(l.porStatus?.aprobada || 0) > 0 ? ` (además de ${l.porStatus.aprobada} con estatus «aprobada» en cámaras o congresos locales)` : ''}.{topTema ? ` El tema más legislado es «${topTema.k}» (${topTema.v} menciones).` : ''}{topAjuste ? ` El ordenamiento más intervenido es ${topAjuste.k} (${topAjuste.v}).` : ''}
            </li>
            <li>
              <strong>Los tribunales ya fijan reglas prácticas:</strong> existen <strong>{ca.total} casos judiciales</strong> documentados, de los cuales {ca.conCriterio} ({pctCriterio}%) ya produjeron criterios o precedentes en materias como amparo, propiedad intelectual y electoral.
            </li>
            <li>
              <strong>Trazabilidad verificable:</strong> {cf.oficialPct.iniciativas}% de iniciativas, {cf.oficialPct.casos}% de casos y {cf.oficialPct.anuncios}% de anuncios cuentan con respaldo directo en fuente oficial; el resto está documentado con fuente pública verificable ({cf.sinFuente} sin URL).
            </li>
          </ul>
        </Card>
      </div>

      {/* CAP 1 — TRACKER */}
      <Section eyebrow="01 · Rendición de cuentas" title="Tracker de cumplimiento y distribución por poder">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>
              Índice de cumplimiento ponderado (Ejecutivo)
            </div>
            <div className="font-serif-display" style={{ fontSize: 52, fontWeight: 600, color: C.cyan, lineHeight: 1 }}>
              {t.ejecutivo.indiceCumplimiento}
              <span style={{ fontSize: 22, color: C.mute }}>/100</span>
            </div>
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 8 }}>
              {t.ejecutivo.n} compromisos del Ejecutivo · {t.ejecutivo.vencidas} con fecha vencida sin operar
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="font-sans-tech text-xs text-slate-500 mb-2">
                Distribución del universo total ({t.totalAnuncios} anuncios) por poder/sector
              </div>
              {poderEntries.map(([k, v]) => (
                <Bar key={k} label={PODER_ES[k] || k} value={v} max={poderMax} color={C.cyan} />
              ))}
            </div>
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>
              Estatus de los {t.ejecutivo.n} compromisos del Ejecutivo (clic para explorar)
            </div>
            <Bar label="Operando" value={op.operando || 0} max={t.ejecutivo.n} color={C.green} href="/?status=operando#tracker" />
            <Bar label="Concluido" value={op.concluido || 0} max={t.ejecutivo.n} color={C.teal} href="/?status=concluido#tracker" />
            <Bar label="En desarrollo" value={op.en_desarrollo || 0} max={t.ejecutivo.n} color={C.blue} href="/?status=en_desarrollo#tracker" />
            <Bar label="Prometido" value={op.prometido || 0} max={t.ejecutivo.n} color={C.amber} href="/?status=prometido#tracker" />
            <Bar label="Incumplido" value={op.incumplido || 0} max={t.ejecutivo.n} color={C.red} href="/?status=incumplido#tracker" />
            <Bar label="Abandonado" value={op.abandonado || 0} max={t.ejecutivo.n} color={C.slate} href="/?status=abandonado#tracker" />
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 8 }}>
              Cumplimiento por dependencia normalizada (≥2 compromisos)
            </div>
            {t.ejecutivo.porDependencia.map((x) => (
              <Bar
                key={x.dependencia}
                label={`${x.dependencia} (${x.n})`}
                value={x.score}
                max={100}
                color={x.score >= 70 ? C.green : x.score >= 40 ? C.amber : C.red}
                suffix="/100"
                href={`/?q=${encodeURIComponent(x.dependencia)}#tracker`}
              />
            ))}
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <Card>
            <details>
              <summary className="font-sans-tech" style={{ fontSize: 13, color: C.mute, cursor: 'pointer' }}>
                Cómo se calcula este índice (universo, fórmula y corte)
              </summary>
              <div className="font-sans-tech" style={{ fontSize: 12.5, color: C.body, lineHeight: 1.75, marginTop: 10 }}>
                <p>
                  <b>Universo:</b> los {t.ejecutivo.n} anuncios clasificados como <b>Poder Ejecutivo</b> (de un total de {t.totalAnuncios} registros en el Tracker de la portada, que incluye también Legislativo, Judicial, academia y sector privado).
                </p>
                <p style={{ marginTop: 8 }}>
                  <b>Fórmula:</b> promedio de pesos por estatus × 100, aplicado de manera idéntica al índice general y a cada dependencia. Pesos: operando = 1 · concluido = 1 · en desarrollo = 0.5 (0.35 si su fecha prometida ya venció) · prometido = 0.25 · incumplido y abandonado = 0.
                </p>
              </div>
            </details>
          </Card>
        </div>
      </Section>

      {/* CAP 2 — LEGISLACIÓN */}
      <Section eyebrow="02 · Legislación" title="De propuesta a ley — cámaras, estatus y leyes reformadas">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Enfoque regulatorio</div>
            <Bar label="Ajustes normativos (reformas puntuales)" value={l.enfoque.ajuste} max={l.total} color={C.amber} href="/legislacion" />
            <Bar label="Ley integral / marco general de IA" value={l.enfoque.integral} max={l.total} color={C.blue} href="/legislacion?ordenamiento=ley_ia" />
            {l.enfoque.otro > 0 && <Bar label="Otros instrumentos / puntos de acuerdo" value={l.enfoque.otro} max={l.total} color={C.slate} href="/legislacion" />}
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 8 }}>
              De {l.total} iniciativas,{' '}
              <Link href="/legislacion?status=publicada" className="underline font-semibold" style={{ color: C.green }}>
                {l.leyVigente} figuran como publicadas / vigentes
              </Link>
              {(l.porStatus?.aprobada || 0) > 0 && (
                <>
                  {' '}y {l.porStatus.aprobada} adicionales registran estatus «aprobada» (
                  <Link href="/legislacion?status=aprobada" className="text-blue-700 underline">
                    ver las {l.leyVigente + l.porStatus.aprobada} aprobadas y publicadas
                  </Link>
                  )
                </>
              )}
              .{' '}
              <Link href="/proceso-legislativo" className="text-blue-700 underline">Ver seguimiento LGIA →</Link>
            </div>
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>Temas más legislados</div>
            {l.porTema.slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k.replace(/_/g, ' ')} value={x.v} max={temaMax} color={C.cyan} href={`/legislacion?q=${encodeURIComponent(x.k.replace(/_/g, ' '))}`} />
            ))}
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Por cámara / congreso</div>
            {(l.porCamara || []).slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k} value={x.v} max={camaraMax} color={C.blue} href={`/legislacion?q=${encodeURIComponent(x.k)}`} />
            ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Embudo por estatus</div>
            {legStatusEntries.slice(0, 7).map(([k, v]) => (
              <Bar key={k} label={k.replace(/_/g, ' ')} value={v} max={legStatusMax} color={/aprobad|publicad|vigente/.test(k) ? C.green : /desech|archiv|rechaz/.test(k) ? C.slate : C.amber} />
            ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Leyes más reformadas</div>
            {(l.ajustesPorLey || []).slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k} value={x.v} max={ajusteMax} color={C.teal} href={`/legislacion?q=${encodeURIComponent(x.k)}`} />
            ))}
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>Iniciativas por año</div>
            <div className="flex items-end gap-2" style={{ height: 120, marginTop: 8 }}>
              {Object.entries(l.porAnio)
                .filter(([y]) => y !== '?')
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([y, v]) => (
                  <div key={y} className="flex-1 flex flex-col items-center justify-end" style={{ height: '100%' }}>
                    <div className="font-mono" style={{ fontSize: 11, color: C.ink, fontWeight: 600 }}>{v}</div>
                    <div style={{ width: '70%', height: `${(v / aniosMax) * 100}%`, background: C.blue, borderRadius: '4px 4px 0 0', minHeight: 3 }} />
                    <div className="font-mono" style={{ fontSize: 10, color: C.mute, marginTop: 4 }}>{y}</div>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </Section>

      {/* CAP 3 — RANKING ESTATAL */}
      <Section eyebrow="03 · Federalismo" title="Ranking estatal de IA">
        <Card>
          <div className="font-sans-tech" style={{ fontSize: 14, color: C.body, marginBottom: 10 }}>
            La actividad legislativa en IA es predominantemente <b style={{ color: C.ink }}>federal</b>: {e.federal} de {e.federal + e.totalEstatal} iniciativas ({pctFederal}%). Solo <b style={{ color: C.ink }}>{e.porEstado.length}</b> entidades federativas registran iniciativas locales documentadas.
          </div>
          {e.porEstado.slice(0, 15).map((x) => (
            <Bar
              key={x.estado}
              label={x.estado}
              value={x.n}
              max={estadoMax}
              color={C.green}
              href={`/legislacion?entidad=${encodeURIComponent(x.estado)}`}
            />
          ))}
        </Card>
      </Section>

      {/* CAP 4 — CASOS */}
      <Section eyebrow="04 · Jurisprudencia" title="Precedentes judiciales y órganos emisores">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="flex gap-8 flex-wrap mb-4">
              <div>
                <div className="font-serif-display" style={{ fontSize: 40, fontWeight: 600, color: C.ink }}>{ca.total}</div>
                <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute }}>casos documentados</div>
              </div>
              <div>
                <div className="font-serif-display" style={{ fontSize: 40, fontWeight: 600, color: C.purple }}>{ca.conCriterio}</div>
                <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute }}>con criterio o precedente</div>
              </div>
            </div>
            <div className="font-sans-tech text-xs text-slate-500 mb-2">Por materia</div>
            {Object.entries(ca.porMateria)
              .sort((a, b) => b[1] - a[1])
              .map(([k, v]) => (
                <Bar key={k} label={k} value={v} max={ca.total} color={C.purple} href={`/casos-ia?materia=${encodeURIComponent(k)}`} />
              ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>
              Principales tribunales y órganos emisores
            </div>
            {tribunalesTop.map(([k, v]) => (
              <Bar key={k} label={k} value={v} max={tribunalMax} color={C.blue} href={`/casos-ia?q=${encodeURIComponent(k.slice(0, 32))}`} />
            ))}
          </Card>
        </div>
      </Section>

      {/* CAP 5 — METODOLOGÍA */}
      <Section eyebrow="05 · Metodología y trazabilidad" title="Niveles de confianza de las fuentes">
        <Card>
          <div className="font-sans-tech" style={{ fontSize: 14, color: C.body, marginBottom: 10 }}>
            <b style={{ color: cf.sinFuente === 0 ? C.green : C.amber }}>{cf.sinFuente} registros sin URL</b> en el corte actual. Porcentaje respaldado por fuente oficial directa (validación estricta de dominio):
          </div>
          <Bar label="Iniciativas legislativas" value={cf.oficialPct.iniciativas} max={100} color={C.green} suffix="%" href="/legislacion" />
          <Bar label="Casos judiciales" value={cf.oficialPct.casos} max={100} color={C.purple} suffix="%" href="/casos-ia" />
          <Bar label="Anuncios públicos" value={cf.oficialPct.anuncios} max={100} color={C.amber} suffix="%" href="/?confianza=oficial#tracker" />
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-sans-tech">
            <Link href="/auditoria" className="text-blue-700 hover:underline font-medium">
              Ver tabla pública de auditoría de fuentes →
            </Link>
            <Link href="/metodologia" className="text-slate-600 hover:underline">
              Metodología completa →
            </Link>
            <Link href="/recap" className="text-slate-600 hover:underline">
              Recaps mensuales →
            </Link>
          </div>
        </Card>

        <div className="print:hidden">
          <CitaYCorreccion
            titulo="Índice de Inteligencia Artificial en el Estado Mexicano 2026"
            ruta="/informe-2026"
            fechaReferencia={d.generatedAt}
            tipoRegistro="informe"
            locale="es"
          />
        </div>
      </Section>
    </div>
  );
}
