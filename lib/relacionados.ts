// Motor ligero de vínculos cruzados entre los tres poderes (Ejecutivo, Legislativo, Judicial).
// Reutiliza taxonomía temática, dependencias/actores y enlaces editoriales verificados.

export type PilarTipo = 'anuncio' | 'iniciativa' | 'caso';

export interface ExpedienteRelacionado {
  id: string;
  pilar: PilarTipo;
  titulo: string;
  subtitulo: string;
  estado: string;
  href: string;
  motivo: string;
  score: number;
}

export interface OrigenRelacion {
  id: string;
  pilar: PilarTipo;
  titulo?: string;
  dependencia?: string;
  responsable?: string;
  tribunal?: string;
  proponente?: string;
  temas?: string[];
  materia?: string;
  texto?: string;
}

function norm(s: string): string {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TEMA_REGLAS: Array<{ clave: string; labelEs: string; labelEn: string; re: RegExp }> = [
  { clave: 'propiedad_intelectual', labelEs: 'Propiedad intelectual y derechos de autor', labelEn: 'Intellectual property & copyright', re: /propiedad[_\s]intelectual|derechos?[_\s]de[_\s]autor|lfda|indautor|impi|marcanet|rompehielos|avatar virtual|autoria|patente|obra generada/ },
  { clave: 'deepfakes', labelEs: 'Deepfakes y violencia digital', labelEn: 'Deepfakes & digital violence', re: /deepfake|violencia[_\s]digital|contenido sintetico|suplantacion|imagen.*intima|codigo penal|176 bis|199/ },
  { clave: 'ia_judicial', labelEs: 'IA en el Poder Judicial y acceso a justicia', labelEn: 'AI in the judiciary', re: /herramientas?[_\s]j(urisdiccional|udicial)|etica[_\s]judicial|jurimetria|amparo|scjn|tribunal|juzgado|sentencia|citas jurisprudenciales|accesibilidad/ },
  { clave: 'electoral', labelEs: 'IA y propaganda electoral', labelEn: 'AI & electoral campaigns', re: /electoral|tepjf|\bine\b|propaganda|campana|eleccion/ },
  { clave: 'privacidad', labelEs: 'Privacidad, biometría y datos personales', labelEn: 'Privacy, biometrics & personal data', re: /privacidad|datos[_\s]personales|biometric|curp|linea celular|vigilancia|reconocimiento facial/ },
  { clave: 'salud', labelEs: 'IA en salud', labelEn: 'AI in healthcare', re: /\bsalud\b|imss|issste|hospital|medic|diagnostico|telemedicina/ },
  { clave: 'educacion', labelEs: 'IA en educación y talento', labelEn: 'AI in education & talent', re: /educacion|\bsep\b|escuela|universidad|unam|ipn|tecnm|aula|pantalla|unesco|talento/ },
  { clave: 'regulacion_general', labelEs: 'Ley General y marco regulatorio integral', labelEn: 'General AI Law & regulatory framework', re: /ley general|ley federal|articulo 73|art\.\s*73|facultar al congreso|regulacion[_\s]general|marco regulatorio|autoridad nacional/ },
  { clave: 'ciberseguridad', labelEs: 'Ciberseguridad y delitos informáticos', labelEn: 'Cybersecurity & cybercrime', re: /ciberseguridad|delitos?[_\s]informatic|fraude|extorsion|estafa/ },
  { clave: 'laboral', labelEs: 'IA y ámbito laboral', labelEn: 'AI & labor', re: /laboral|trabajo|empleo|trabajador|sindicato/ },
  { clave: 'infraestructura', labelEs: 'Infraestructura, nube y supercómputo', labelEn: 'Infrastructure, cloud & supercomputing', re: /coatlicue|supercomput|centro de datos|data center|nube|nvidia|semiconductor|atdt|secihti/ },
];

export function extraerClavesTematicas(origen: {
  titulo?: string;
  temas?: string[];
  materia?: string;
  dependencia?: string;
  tribunal?: string;
  texto?: string;
}): string[] {
  const blob = norm(
    [
      origen.titulo,
      origen.materia,
      origen.dependencia,
      origen.tribunal,
      ...(origen.temas || []),
      (origen.texto || '').slice(0, 500),
    ]
      .filter(Boolean)
      .join(' '),
  );
  const out: string[] = [];
  for (const r of TEMA_REGLAS) {
    if (r.re.test(blob)) out.push(r.clave);
  }
  return out;
}

export function etiquetaTemaRelacion(clave: string, locale: 'es' | 'en' = 'es'): string {
  const found = TEMA_REGLAS.find((r) => r.clave === clave);
  return found ? (locale === 'en' ? found.labelEn : found.labelEs) : clave.replace(/_/g, ' ');
}

export interface CatalogoCruzado {
  anuncios: Array<Record<string, unknown>>;
  iniciativas: Array<Record<string, unknown>>;
  casos: Array<Record<string, unknown>>;
}

export function calcularRelacionados(
  origen: OrigenRelacion,
  catalogo: CatalogoCruzado,
  locale: 'es' | 'en' = 'es',
  maxPorPilar = 3,
): ExpedienteRelacionado[] {
  const prefix = locale === 'en' ? '/en' : '';
  const clavesOrigen = new Set(extraerClavesTematicas(origen));
  const depOrigen = norm(origen.dependencia || '');
  const propOrigen = norm(origen.proponente || '');
  const tribOrigen = norm(origen.tribunal || '');

  const candidatos: ExpedienteRelacionado[] = [];

  const puntuar = (
    itemId: string,
    pilar: PilarTipo,
    titulo: string,
    subtitulo: string,
    estado: string,
    href: string,
    clavesItem: string[],
    mismoActor: boolean,
    motivoActor: string,
  ) => {
    if (!itemId || !titulo) return;
    if (pilar === origen.pilar && itemId === origen.id) return;
    const compartidas = clavesItem.filter((c) => clavesOrigen.has(c));
    let score = compartidas.length * 3;
    if (pilar !== origen.pilar && compartidas.length > 0) score += 2; // Prioriza cruces entre poderes
    if (mismoActor) score += 4;
    if (score < 3) return;

    const motivo = mismoActor
      ? motivoActor
      : etiquetaTemaRelacion(compartidas[0], locale);

    candidatos.push({ id: itemId, pilar, titulo, subtitulo, estado, href, motivo, score });
  };

  for (const a of catalogo.anuncios) {
    const id = String(a.id || '');
    const titulo = String(a.titulo || '');
    const dep = String(a.dependencia || a.responsable || '');
    const claves = extraerClavesTematicas({
      titulo,
      dependencia: dep,
      texto: String(a.descripcion || ''),
    });
    const mismoActor = Boolean(depOrigen && norm(dep) && norm(dep) === depOrigen);
    puntuar(
      id,
      'anuncio',
      titulo,
      dep,
      String(a.status || ''),
      `${prefix}/anuncio/${id}`,
      claves,
      mismoActor,
      locale === 'en' ? `Same agency: ${dep}` : `Misma dependencia: ${dep}`,
    );
  }

  for (const i of catalogo.iniciativas) {
    const id = String(i.id || '');
    const titulo = String(i.titulo || '');
    const temas = [
      ...(Array.isArray(i.tematicas) ? i.tematicas : []),
      ...(Array.isArray(i.temas) ? i.temas : []),
      ...(i.categoriaTema ? [String(i.categoriaTema)] : []),
    ].map(String);
    const camara = String(i.camara || '');
    const prop = String(i.proponente || '');
    const claves = extraerClavesTematicas({
      titulo,
      temas,
      texto: String(i.resumen || i.descripcion || ''),
    });
    const mismoActor = Boolean(propOrigen && norm(prop) && norm(prop) === propOrigen && prop.length > 4);
    puntuar(
      id,
      'iniciativa',
      titulo,
      [camara, prop].filter(Boolean).join(' · '),
      String(i.status || i.estatus || ''),
      `${prefix}/legislacion/${id}`,
      claves,
      mismoActor,
      locale === 'en' ? `Same sponsor: ${prop}` : `Mismo proponente: ${prop}`,
    );
  }

  for (const c of catalogo.casos) {
    const id = String(c.id || '');
    const titulo = String(c.nombre || '');
    const tribunal = String(c.tribunalActual || '');
    const claves = extraerClavesTematicas({
      titulo,
      temas: [String(c.temaIA || ''), String(c.subtema || '')].filter(Boolean),
      materia: String(c.materia || ''),
      tribunal,
      texto: `${String(c.resumen || '')} ${String(c.elementoIA || '')}`,
    });
    const mismoActor = Boolean(tribOrigen && norm(tribunal) && norm(tribunal) === tribOrigen);
    puntuar(
      id,
      'caso',
      titulo,
      [tribunal, String(c.expedienteActual || '')].filter(Boolean).join(' · '),
      String(c.estado || ''),
      `${prefix}/casos-ia/${id}`,
      claves,
      mismoActor,
      locale === 'en' ? `Same court: ${tribunal}` : `Mismo tribunal: ${tribunal}`,
    );
  }

  // Tomar top por pilar, priorizando los otros dos poderes primero
  const ordenPilares: PilarTipo[] = (['caso', 'iniciativa', 'anuncio'] as PilarTipo[]).sort(
    (a, b) => Number(a === origen.pilar) - Number(b === origen.pilar),
  );

  const seleccionados: ExpedienteRelacionado[] = [];
  for (const p of ordenPilares) {
    const delPilar = candidatos
      .filter((c) => c.pilar === p)
      .sort((a, b) => b.score - a.score)
      .slice(0, maxPorPilar);
    seleccionados.push(...delPilar);
  }

  return seleccionados.slice(0, 6);
}
