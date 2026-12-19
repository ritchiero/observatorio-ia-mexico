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

const PODER_EN: Record<string, string> = {
  ejecutivo: 'Executive Branch',
  legislativo: 'Legislative Branch',
  judicial: 'Judiciary',
  academia: 'Academia & public universities',
  privado: 'Private sector / partnerships',
};

export default function Informe2026En() {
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

  if (err) return <div className="min-h-screen flex items-center justify-center text-gray-500 font-sans-tech">Could not load the index.</div>;
  if (!d) return <div className="min-h-screen flex items-center justify-center text-gray-400 font-sans-tech">Computing the index…</div>;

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

  return (
    <div className="min-h-screen print:bg-white" style={{ background: '#F8FAFC' }}>
      <header style={{ maxWidth: 920, margin: '0 auto', padding: '48px 20px 8px', textAlign: 'center' }}>
        <div className="font-mono uppercase" style={{ fontSize: 12, letterSpacing: '0.26em', color: C.cyan, fontWeight: 600 }}>
          Observatorio · Live Annual Report
        </div>
        <h1
          className="font-serif-display"
          style={{ fontSize: 'clamp(32px,6vw,56px)', color: C.ink, margin: '14px 0 6px', fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1.05 }}
        >
          AI in the Mexican<br />
          State — <em style={{ color: C.cyan, fontStyle: 'italic' }}>2026</em>
        </h1>
        <p className="font-serif-display" style={{ color: C.body, fontSize: 17, maxWidth: 620, margin: '10px auto 0' }}>
          What the Mexican state promised, what Congress legislated, and what courts ruled on artificial intelligence — backed by verifiable sources and Open Data.
        </p>
        <p className="font-mono" style={{ fontSize: 11, color: C.mute, marginTop: 12 }}>
          Live cut · {new Date(d.generatedAt).toLocaleDateString('en-US')} · {t.totalAnuncios} announcements · {l.total} bills · {ca.total} cases
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-sans-tech font-medium hover:bg-slate-800"
          >
            <Printer size={14} />
            Print / Save PDF
          </button>
          <a href="/api/indice" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400">
            <Download size={13} /> Index JSON
          </a>
          <a href="/api/export?coleccion=iniciativas" download className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400">
            <Download size={13} /> Bills CSV
          </a>
          <a href="/api/export?coleccion=casos&formato=json" download className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs font-mono text-gray-700 hover:border-blue-400">
            <Download size={13} /> Cases JSON
          </a>
        </div>
      </header>

      <div style={{ maxWidth: 920, margin: '0 auto', padding: '18px 20px' }} className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { n: `${t.ejecutivo.indiceCumplimiento}/100`, l: 'Executive compliance index', sub: `${t.ejecutivo.n} federal commitments`, col: C.cyan, href: '/en#tracker' },
          {
            n: `${l.leyVigente}`,
            l: `of ${l.total} bills published / in force`,
            sub: (l.porStatus?.aprobada || 0) > 0 ? `+ ${l.porStatus.aprobada} recorded as "approved"` : undefined,
            col: C.green,
            href: '/en/legislacion?status=publicada',
          },
          { n: `${pctFederal}%`, l: 'of legislation is federal', sub: `${e.federal} federal · ${e.totalEstatal} state`, col: C.blue, href: '/en/legislacion?entidad=Federal' },
          { n: `${ca.conCriterio}/${ca.total}`, l: `cases with legal standards (${pctCriterio}%)`, sub: 'View criteria & SJF theses', col: C.purple, href: '/en/casos-ia?criterio=con_criterio' },
        ].map((s, i) => (
          <Link key={i} href={s.href} className="block hover:border-blue-300 transition-colors" style={{ border: `1px solid ${C.line}`, background: '#fff', borderRadius: 14, padding: 16 }}>
            <div className="font-serif-display" style={{ fontSize: 30, fontWeight: 600, color: s.col, lineHeight: 1 }}>{s.n}</div>
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 6 }}>{s.l}</div>
            {s.sub && <div className="font-sans-tech" style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>{s.sub}</div>}
          </Link>
        ))}
      </div>

      <div style={{ maxWidth: 920, margin: '0 auto', padding: '4px 20px 20px' }}>
        <Card>
          <h2 className="font-mono uppercase text-[11px] tracking-widest text-slate-500 font-semibold mb-3">
            Executive Key Findings (live snapshot)
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 font-sans-tech leading-relaxed list-disc pl-5">
            <li>
              <strong>Promise-to-delivery gap:</strong> the Executive Branch has {t.ejecutivo.n} tracked commitments (out of {t.totalAnuncios} total public announcements), scoring <strong>{t.ejecutivo.indiceCumplimiento}/100</strong> with {t.ejecutivo.vencidas} past-due commitment(s) still not operating.
            </li>
            <li>
              <strong>Federalized, patchwork legislation:</strong> {pctFederal}% of all {l.total} bills are federal; narrow amendments ({l.enfoque.ajuste}) outnumber comprehensive AI frameworks ({l.enfoque.integral}), and only <strong>{l.leyVigente}</strong> have status &ldquo;published / in force&rdquo;{(l.porStatus?.aprobada || 0) > 0 ? ` (in addition to ${l.porStatus.aprobada} recorded as "approved" in federal or state chambers)` : ''}.
            </li>
            <li>
              <strong>Courts are setting practical rules first:</strong> {ca.conCriterio} of {ca.total} documented court cases ({pctCriterio}%) have already established judicial criteria across amparo, copyright, and electoral law.
            </li>
            <li>
              <strong>Verifiable traceability:</strong> {cf.oficialPct.iniciativas}% of bills, {cf.oficialPct.casos}% of cases, and {cf.oficialPct.anuncios}% of announcements link directly to strict official government/court domains ({cf.sinFuente} records without URL).
            </li>
          </ul>
        </Card>
      </div>

      <Section eyebrow="01 · Accountability" title="Executive compliance & distribution by branch">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Weighted compliance index (Executive)</div>
            <div className="font-serif-display" style={{ fontSize: 52, fontWeight: 600, color: C.cyan, lineHeight: 1 }}>
              {t.ejecutivo.indiceCumplimiento}<span style={{ fontSize: 22, color: C.mute }}>/100</span>
            </div>
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 8 }}>
              {t.ejecutivo.n} Executive commitments · {t.ejecutivo.vencidas} past deadline without operating
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="font-sans-tech text-xs text-slate-500 mb-2">All {t.totalAnuncios} tracked announcements by branch/sector</div>
              {poderEntries.map(([k, v]) => (
                <Bar key={k} label={PODER_EN[k] || k} value={v} max={poderMax} color={C.cyan} />
              ))}
            </div>
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>Status of Executive commitments (click to drill down)</div>
            <Bar label="Operating" value={op.operando || 0} max={t.ejecutivo.n} color={C.green} href="/en?status=operando#tracker" />
            <Bar label="Completed" value={op.concluido || 0} max={t.ejecutivo.n} color={C.teal} href="/en?status=concluido#tracker" />
            <Bar label="In development" value={op.en_desarrollo || 0} max={t.ejecutivo.n} color={C.blue} href="/en?status=en_desarrollo#tracker" />
            <Bar label="Promised" value={op.prometido || 0} max={t.ejecutivo.n} color={C.amber} href="/en?status=prometido#tracker" />
            <Bar label="Unfulfilled" value={op.incumplido || 0} max={t.ejecutivo.n} color={C.red} href="/en?status=incumplido#tracker" />
            <Bar label="Abandoned" value={op.abandonado || 0} max={t.ejecutivo.n} color={C.slate} href="/en?status=abandonado#tracker" />
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 8 }}>Compliance by normalized agency (≥2 commitments)</div>
            {t.ejecutivo.porDependencia.map((x) => (
              <Bar key={x.dependencia} label={`${x.dependencia} (${x.n})`} value={x.score} max={100} color={x.score >= 70 ? C.green : x.score >= 40 ? C.amber : C.red} suffix="/100" href={`/en?q=${encodeURIComponent(x.dependencia)}#tracker`} />
            ))}
          </Card>
        </div>
      </Section>

      <Section eyebrow="02 · Legislation" title="From bill to law — chambers, statuses & target statutes">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Regulatory approach</div>
            <Bar label="Narrow amendments" value={l.enfoque.ajuste} max={l.total} color={C.amber} href="/en/legislacion" />
            <Bar label="Comprehensive AI law" value={l.enfoque.integral} max={l.total} color={C.blue} href="/en/legislacion?ordenamiento=ley_ia" />
            {l.enfoque.otro > 0 && <Bar label="Other instruments" value={l.enfoque.otro} max={l.total} color={C.slate} href="/en/legislacion" />}
            <div className="font-sans-tech" style={{ fontSize: 12, color: C.mute, marginTop: 8 }}>
              Of {l.total} bills,{' '}
              <Link href="/en/legislacion?status=publicada" className="underline font-semibold" style={{ color: C.green }}>
                {l.leyVigente} are published / in force
              </Link>
              {(l.porStatus?.aprobada || 0) > 0 && (
                <>
                  {' '}and {l.porStatus.aprobada} more are recorded as &ldquo;approved&rdquo; (
                  <Link href="/en/legislacion?status=aprobada" className="text-blue-700 underline">
                    view all {l.leyVigente + l.porStatus.aprobada} approved &amp; published
                  </Link>
                  )
                </>
              )}
              .{' '}
              <Link href="/en/proceso-legislativo" className="text-blue-700 underline">View LGIA tracker →</Link>
            </div>
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>Most-legislated topics</div>
            {l.porTema.slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k.replace(/_/g, ' ')} value={x.v} max={temaMax} color={C.cyan} href={`/en/legislacion?q=${encodeURIComponent(x.k.replace(/_/g, ' '))}`} />
            ))}
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>By chamber</div>
            {(l.porCamara || []).slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k} value={x.v} max={camaraMax} color={C.blue} href={`/en/legislacion?q=${encodeURIComponent(x.k)}`} />
            ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Status funnel</div>
            {legStatusEntries.slice(0, 7).map(([k, v]) => (
              <Bar key={k} label={k.replace(/_/g, ' ')} value={v} max={legStatusMax} color={/aprobad|publicad|vigente/.test(k) ? C.green : /desech|archiv|rechaz/.test(k) ? C.slate : C.amber} />
            ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Most-amended statutes</div>
            {(l.ajustesPorLey || []).slice(0, 7).map((x) => (
              <Bar key={x.k} label={x.k} value={x.v} max={ajusteMax} color={C.teal} href={`/en/legislacion?q=${encodeURIComponent(x.k)}`} />
            ))}
          </Card>
        </div>

        <div style={{ marginTop: 16 }}>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 4 }}>Bills by year</div>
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

      <Section eyebrow="03 · Federalism" title="State-by-state AI legislation ranking">
        <Card>
          <div className="font-sans-tech" style={{ fontSize: 14, color: C.body, marginBottom: 10 }}>
            AI legislation in Mexico is heavily <b style={{ color: C.ink }}>federal</b>: {e.federal} of {e.federal + e.totalEstatal} bills ({pctFederal}%). Only <b style={{ color: C.ink }}>{e.porEstado.length}</b> states have documented local bills.
          </div>
          {e.porEstado.slice(0, 15).map((x) => (
            <Bar key={x.estado} label={x.estado} value={x.n} max={estadoMax} color={C.green} href={`/en/legislacion?entidad=${encodeURIComponent(x.estado)}`} />
          ))}
        </Card>
      </Section>

      <Section eyebrow="04 · Case law" title="Judicial precedents & issuing courts">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="flex gap-8 flex-wrap mb-4">
              <div><div className="font-serif-display" style={{ fontSize: 40, fontWeight: 600, color: C.ink }}>{ca.total}</div><div className="font-sans-tech" style={{ fontSize: 12, color: C.mute }}>documented cases</div></div>
              <div><div className="font-serif-display" style={{ fontSize: 40, fontWeight: 600, color: C.purple }}>{ca.conCriterio}</div><div className="font-sans-tech" style={{ fontSize: 12, color: C.mute }}>with legal standard</div></div>
            </div>
            <div className="font-sans-tech text-xs text-slate-500 mb-2">By area of law</div>
            {Object.entries(ca.porMateria).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
              <Bar key={k} label={k} value={v} max={ca.total} color={C.purple} href={`/en/casos-ia?materia=${encodeURIComponent(k)}`} />
            ))}
          </Card>
          <Card>
            <div className="font-sans-tech" style={{ fontSize: 13, color: C.mute, marginBottom: 6 }}>Leading issuing courts</div>
            {tribunalesTop.map(([k, v]) => (
              <Bar key={k} label={k} value={v} max={tribunalMax} color={C.blue} href={`/en/casos-ia?q=${encodeURIComponent(k.slice(0, 32))}`} />
            ))}
          </Card>
        </div>
      </Section>

      <Section eyebrow="05 · Methodology" title="Traceability and confidence levels">
        <Card>
          <div className="font-sans-tech" style={{ fontSize: 14, color: C.body, marginBottom: 10 }}>
            <b style={{ color: cf.sinFuente === 0 ? C.green : C.amber }}>{cf.sinFuente} records without URL</b> in the current cut. Share backed by official government/court domains:
          </div>
          <Bar label="Bills" value={cf.oficialPct.iniciativas} max={100} color={C.green} suffix="%" href="/en/legislacion" />
          <Bar label="Cases" value={cf.oficialPct.casos} max={100} color={C.purple} suffix="%" href="/en/casos-ia" />
          <Bar label="Announcements" value={cf.oficialPct.anuncios} max={100} color={C.amber} suffix="%" href="/en?confianza=oficial#tracker" />
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-sans-tech">
            <Link href="/en/auditoria" className="text-blue-700 hover:underline font-medium">View public source audit →</Link>
            <Link href="/en/metodologia" className="text-slate-600 hover:underline">Full methodology →</Link>
            <Link href="/en/recap" className="text-slate-600 hover:underline">Monthly recaps →</Link>
          </div>
        </Card>

        <div className="print:hidden">
          <CitaYCorreccion
            titulo="AI in the Mexican State 2026 — Live Annual Report"
            ruta="/en/informe-2026"
            fechaReferencia={d.generatedAt}
            tipoRegistro="informe"
            locale="en"
          />
        </div>
      </Section>
    </div>
  );
}
