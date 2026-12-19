import { NextResponse } from 'next/server';
import { esFederal, etiquetaCamara, entidadDe } from '@/lib/camaras';
import { getAdminDb } from '@/lib/firebase-admin';
import { enteDeLabel, ENTE_NOMBRE } from '@/lib/entes';
import { nivelConfianza } from '@/lib/nivelConfianza';
import { indexarAnuncios, indexarIniciativas } from '@/data/indice-editorial-16-dic';
import { agregarCasosEditoriales } from '@/data/casos-ia-editoriales';
import { criteriosDelCaso, type CasoIA } from '@/types/casos-ia';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// ---- helpers ----
type Doc = Record<string, unknown>;

function yearOf(v: unknown): string {
  if (v && typeof (v as { toDate?: () => Date }).toDate === 'function') {
    return String((v as { toDate: () => Date }).toDate().getUTCFullYear());
  }
  if (v && typeof v === 'object' && typeof (v as { _seconds?: unknown })._seconds === 'number') {
    return String(new Date(((v as { _seconds: number })._seconds) * 1000).getUTCFullYear());
  }
  const m = String(v ?? '').match(/(20\d{2})/);
  return m ? m[1] : '?';
}

function poderDe(d: Doc): string {
  const label = `${d.dependencia ?? ''} ${d.responsable ?? ''}`.trim();
  const ente = enteDeLabel(label);
  return ente ? ENTE_NOMBRE[ente] : 'Otro';
}

// Normaliza variantes frecuentes de dependencias para no fragmentar el ranking
function normalizarDependencia(raw: string): string {
  const v = raw.trim().replace(/\s+/g, ' ');
  if (!v) return 'Sin dependencia';
  const low = v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (low === 'atdt' || low.startsWith('agencia de transformacion digital')) {
    return 'Agencia de Transformación Digital y Telecomunicaciones (ATDT)';
  }
  if (low === 'presidencia' || low === 'presidencia de la republica') {
    return 'Presidencia de la República';
  }
  if (low === 'secihti' || low.includes('secretaria de ciencia, humanidades')) {
    return 'Secretaría de Ciencia, Humanidades, Tecnología e Innovación (SECIHTI)';
  }
  if (low === 'sep' || low === 'secretaria de educacion publica') {
    return 'Secretaría de Educación Pública (SEP)';
  }
  if (low === 'secretaria de economia') return 'Secretaría de Economía';
  if (low === 'secretaria de salud' || low === 'ssa') return 'Secretaría de Salud';
  if (low === 'secretaria de cultura') return 'Secretaría de Cultura';
  if (low === 'impi' || low.includes('instituto mexicano de la propiedad industrial')) {
    return 'Instituto Mexicano de la Propiedad Industrial (IMPI)';
  }
  if (low === 'indautor' || low.includes('instituto nacional del derecho de autor')) {
    return 'Instituto Nacional del Derecho de Autor (INDAUTOR)';
  }
  return v;
}

function estadoDe(d: Doc): string {
  if (esFederal(d.camara)) return 'Federal';
  const detected = entidadDe({
    camara: d.camara,
    entidadFederativa: d.entidadFederativa,
    legislatura: d.legislatura,
  });
  if (detected) return detected;
  const blob = `${d.camara ?? ''} ${d.entidadFederativa ?? ''} ${d.legislatura ?? ''}`.toLowerCase();
  if (/local|estatal|congreso d/.test(blob)) return 'Estatal (sin especificar)';
  return 'Federal';
}

function enfoque(tipo: string): 'integral' | 'ajuste' | 'otro' {
  const t = (tipo || '').toLowerCase();
  if (t.startsWith('reforma')) return 'ajuste';
  if (t.includes('ley')) return 'integral';
  return 'otro';
}

// Peso editorial: 'concluido' (compromiso acotado cumplido) vale 1, igual que 'operando'
const PESO: Record<string, number> = {
  operando: 1,
  concluido: 1,
  en_desarrollo: 0.5,
  prometido: 0.25,
  incumplido: 0,
  abandonado: 0,
};
const PESO_RETRASO = 0.35; // en_desarrollo con fecha prometida vencida pesa menos que uno en tiempo

function fpStr(a: Doc): string {
  if (yearOf(a.fechaPrometida) === '?') return '';
  const raw = a.fechaPrometida;
  if (raw && typeof (raw as { toDate?: () => Date }).toDate === 'function') {
    return (raw as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  if (raw && typeof raw === 'object' && typeof (raw as { _seconds?: unknown })._seconds === 'number') {
    return new Date(((raw as { _seconds: number })._seconds) * 1000).toISOString().slice(0, 10);
  }
  return String(raw ?? '').slice(0, 10);
}

function pesoDe(a: Doc, hoy: string): number {
  const st = String(a.status ?? '').toLowerCase();
  const fp = fpStr(a);
  if (st === 'en_desarrollo' && fp && fp < hoy) return PESO_RETRASO;
  return PESO[st] ?? 0;
}

function inc(o: Record<string, number>, k: string) {
  o[k] = (o[k] || 0) + 1;
}

function topN(o: Record<string, number>, n: number) {
  return Object.entries(o)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k, v]) => ({ k, v }));
}

export async function GET() {
  try {
    const db = getAdminDb();
    const hoy = new Date().toISOString().slice(0, 10);
    const [aSnap, iSnap, cSnap] = await Promise.all([
      db.collection('anuncios').get(),
      db.collection('iniciativas').get(),
      db.collection('casos_ia').get(),
    ]);

    // Aplicar las mismas capas editoriales que los catálogos públicos (veracidad consistente)
    const rawAnuncios = aSnap.docs
      .filter((d) => !d.data().oculto)
      .map((d) => ({ id: d.id, ...d.data() }) as Doc);
    const rawInis = iSnap.docs
      .filter((d) => !d.data().oculto)
      .map((d) => ({ id: d.id, ...d.data() }) as Doc);
    const rawCasos = cSnap.docs
      .filter((d) => !d.data().oculto)
      .map((d) => ({ id: d.id, ...d.data() }) as unknown as CasoIA);

    const anuncios = indexarAnuncios(rawAnuncios);
    const inis = indexarIniciativas(rawInis);
    const casos = agregarCasosEditoriales(rawCasos) as unknown as Doc[];

    // ---- TRACKER (Ejecutivo + desglose por ente) ----
    const porPoder: Record<string, number> = {};
    anuncios.forEach((a) => inc(porPoder, poderDe(a)));
    const ejec = anuncios.filter((a) => poderDe(a) === 'Ejecutivo');
    const trkStatus: Record<string, number> = {};
    ejec.forEach((a) => inc(trkStatus, String(a.status ?? 'sin_clasificar').toLowerCase()));
    const indice = ejec.length
      ? Math.round((ejec.reduce((s, a) => s + pesoDe(a, hoy), 0) / ejec.length) * 100)
      : 0;
    const vencidas = ejec.filter((a) => {
      const fp = fpStr(a);
      return fp && fp < hoy && ['prometido', 'en_desarrollo', 'incumplido'].includes(String(a.status ?? '').toLowerCase());
    }).length;
    const retrasadas = ejec.filter((a) => {
      const fp = fpStr(a);
      return fp && fp < hoy && String(a.status ?? '').toLowerCase() === 'en_desarrollo';
    }).length;

    // Penalización por retraso aplicada consistentemente también por dependencia
    const depScore: Record<string, { n: number; sum: number }> = {};
    ejec.forEach((a) => {
      const d = normalizarDependencia(String(a.dependencia || a.responsable || ''));
      depScore[d] = depScore[d] || { n: 0, sum: 0 };
      depScore[d].n++;
      depScore[d].sum += pesoDe(a, hoy);
    });
    const porDependencia = Object.entries(depScore)
      .filter(([, v]) => v.n >= 2)
      .map(([d, v]) => ({ dependencia: d, n: v.n, score: Math.round((v.sum / v.n) * 100) }))
      .sort((a, b) => b.score - a.score || b.n - a.n);

    // ---- LEGISLACIÓN ----
    const legStatus: Record<string, number> = {};
    inis.forEach((i) => inc(legStatus, String(i.estatus || i.status || 'en_comisiones').toLowerCase()));
    const enf = { integral: 0, ajuste: 0, otro: 0 };
    const ajustesPorLey: Record<string, number> = {};
    const porTema: Record<string, number> = {};
    const porCamara: Record<string, number> = {};
    const porAnio: Record<string, number> = {};
    inis.forEach((i) => {
      const e = enfoque(String(i.tipo ?? ''));
      enf[e]++;
      if (e === 'ajuste') inc(ajustesPorLey, String(i.tipo ?? 'reforma_otra'));
      inc(porCamara, etiquetaCamara(i.camara));
      inc(porAnio, yearOf(i.fecha));
      const temas = [
        ...(Array.isArray(i.tematicas) ? (i.tematicas as string[]) : []),
        ...(Array.isArray(i.temas) ? (i.temas as string[]) : []),
      ];
      const vistos = new Set<string>();
      for (const t of temas) {
        const key = String(t).trim().toLowerCase().replace(/\s+/g, '_');
        if (key && !vistos.has(key)) {
          vistos.add(key);
          inc(porTema, key);
        }
      }
    });

    const leyVigente = (legStatus['publicada'] || 0) + (legStatus['vigente'] || 0);

    // ---- RANKING ESTATAL ----
    const porEstado: Record<string, number> = {};
    inis.forEach((i) => inc(porEstado, estadoDe(i)));
    const federal = porEstado['Federal'] || 0;
    const estatalArr = Object.entries(porEstado)
      .filter(([k]) => k !== 'Federal')
      .map(([k, v]) => ({ estado: k, n: v }))
      .sort((a, b) => b.n - a.n);

    // ---- CASOS ----
    const casosMateria: Record<string, number> = {};
    const casosTribunal: Record<string, number> = {};
    casos.forEach((c) => {
      inc(casosMateria, String(c.materia || 'otro').toLowerCase());
      inc(casosTribunal, String(c.tribunalActual || 'Sin tribunal especificado'));
    });
    const conCriterio = casos.filter((c) => criteriosDelCaso(c as unknown as CasoIA).length > 0).length;

    // ---- CONFIANZA / FUENTES (estrictamente por hostname vía lib/nivelConfianza) ----
    const pctOficial = (arr: Doc[]) =>
      arr.length
        ? Math.round((arr.filter((x) => nivelConfianza(x) === 'oficial').length / arr.length) * 100)
        : 0;
    const sinFuente = [...anuncios, ...inis, ...casos].filter(
      (x) => nivelConfianza(x) === 'sin_verificar',
    ).length;

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      tracker: {
        totalAnuncios: anuncios.length,
        porPoder,
        ejecutivo: {
          n: ejec.length,
          indiceCumplimiento: indice,
          porStatus: trkStatus,
          vencidas,
          retrasadas,
          porDependencia,
        },
      },
      legislacion: {
        total: inis.length,
        leyVigente,
        porStatus: legStatus,
        enfoque: enf,
        ajustesPorLey: topN(ajustesPorLey, 8),
        porCamara: topN(porCamara, 8),
        porAnio: Object.fromEntries(Object.entries(porAnio).sort()),
        porTema: topN(porTema, 10),
      },
      estatal: { federal, totalEstatal: inis.length - federal, porEstado: estatalArr },
      casos: { total: casos.length, conCriterio, porMateria: casosMateria, porTribunal: casosTribunal },
      confianza: {
        oficialPct: {
          anuncios: pctOficial(anuncios),
          iniciativas: pctOficial(inis),
          casos: pctOficial(casos),
        },
        sinFuente,
      },
    });
  } catch (error) {
    console.error('[API/indice] error:', error);
    return NextResponse.json({ error: 'Error al computar el índice' }, { status: 500 });
  }
}
