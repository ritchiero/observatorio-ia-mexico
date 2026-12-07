// Fuente alterna oficial de SEGOB. El reporte sin clave contiene la última
// sesión disponible; no sustituye al archivo histórico de la Gaceta.
import { limpiarHtml, type HallazgoGaceta } from './diputados.ts';
import { conteoIA, evidenciaIA, esRelevanteIA } from './keywords.ts';

export const URL_SIL_SESION = 'https://sil.gobernacion.gob.mx/Reportes/Sesion/ReporteSesion.php?Camara=2&Origen=US';

export function parseSesionSilSenado(html: string): { fecha: string; asuntos: number; hallazgos: HallazgoGaceta[] } | null {
  const cabeza = html.slice(0, 13_000);
  const plano = limpiarHtml(cabeza);
  if (!/C[aá]mara de Senadores/i.test(plano)) return null;
  const f = plano.match(/\bFecha:\s*(\d{2})\/(\d{2})\/(\d{4})\b/);
  if (!f) return null;
  const fecha = `${f[3]}-${f[2]}-${f[1]}`;
  const dia = new Date(`${fecha}T00:00:00.000Z`);
  if (!Number.isFinite(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha) return null;

  const anclas = [...html.matchAll(/<a\s+name=["'](\d{6,9})["']\s*>\s*<\/a>/gi)];
  if (!anclas.length) return null;
  const hallazgos: HallazgoGaceta[] = [];
  const vistos = new Set<string>();
  for (let i = 0; i < anclas.length; i++) {
    const a = anclas[i];
    if (vistos.has(a[1])) continue;
    vistos.add(a[1]);
    const bloque = html.slice(a.index + a[0].length, anclas[i + 1]?.index ?? html.length);
    const clase = limpiarHtml(bloque.split(/<\/td>/i, 1)[0]);
    if (!/^(Iniciativa|Proposici[oó]n con punto de acuerdo)$/i.test(clase)) continue;
    const celdas = [...bloque.matchAll(/<td\b[^>]*class=["']simpletextmayor2["'][^>]*>([\s\S]*?)<\/td>/gi)];
    const titulo = limpiarHtml(celdas[0]?.[1] ?? '');
    const texto = limpiarHtml(bloque);
    const cuerpo = texto.match(/Aspectos Relevantes:\s*([\s\S]*?)(?:Presentador[ae]?\/Presentador:\s*|Último Trámite:)/i)?.[1] ?? '';
    const autor = texto.match(/Presentador[ae]?\/Presentador:\s*(.+?)\s*\(([A-Z]+)\)/);
    const tramite = texto.match(/Último Trámite:\s*([^:]{1,110}):/i)?.[1]?.trim();
    if (!titulo || !cuerpo || !autor || !tramite) continue;
    const porTitulo = esRelevanteIA(titulo);
    // SIL resume el objeto del asunto. Una sola mención fuera del objeto no
    // basta: pedir evidencia en la primera proposición o varias menciones.
    const objeto = cuerpo.split(/\.\s+(?:Para ello|Entre lo|Al respecto|En particular)/i, 1)[0].slice(0, 320);
    if (!porTitulo && !/inteligencia\s+artificial|deep\s*fakes?/i.test(objeto) && conteoIA(cuerpo) < 3) continue;
    if (!/^(No se abord[oó]|Turno a comisi[oó]n\b|Se turn[oó]\b)/i.test(tramite)) continue;
    const soloAgenda = /^No se abord[oó]/i.test(tramite);
    hallazgos.push({
      fuente: 'senado', camara: 'senadores', fecha, titulo,
      proponente: autor[1].replace(/^Sen\.\s*/i, '').trim(), grupo: autor[2],
      turno: soloAgenda ? '' : tramite,
      silSoloAgenda: soloAgenda,
      url: `https://sil.gobernacion.gob.mx/movil/?pg=msil%2FMMinuto%2Fasunto%2F${a[1]}`,
      clase: /^Iniciativa$/i.test(clase) ? 'iniciativa' : 'punto_acuerdo',
      textoCompleto: `SIL · Último trámite: ${tramite}. ${cuerpo}`.slice(0, 4000),
      relevancia: porTitulo ? 'titulo' : 'cuerpo', menciones: conteoIA(cuerpo), evidencia: evidenciaIA(cuerpo),
    });
  }
  return { fecha, asuntos: vistos.size, hallazgos };
}
