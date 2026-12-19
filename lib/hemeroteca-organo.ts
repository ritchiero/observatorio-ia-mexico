// Clasificación pura de órgano emisor, logo y jurisdicción para Hemeroteca.
// Separada sin imports @/ para pruebas unitarias directas en Node.

export type ColeccionArchivoOrgano = 'legislacion' | 'casos' | 'anuncios';
export type TonoOrgano = 'green' | 'blue' | 'amber' | 'red' | 'violet' | 'slate';

const ES_ORGANO_JUDICIAL_RE =
  /tribunal|juzgado|suprema corte|\bscjn\b|poder judicial|semanario judicial|\btepjf\b|\btfja\b|sala regional|sala superior|circuito/i;

function textoNormalizado(...partes: Array<string | undefined>): string {
  return partes
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function congresoLocalDetectado(camara?: string, contexto?: string): { label: string; logo: string } | undefined {
  const s = textoNormalizado(camara, contexto);
  if (!s) return undefined;
  if (s.includes('estado de mexico') || s.includes('edomex') || s.includes('mexiquense')) {
    return { label: 'Congreso del Estado de México', logo: '/logos/congreso-edomex.svg' };
  }
  if (s.includes('oaxaca')) return { label: 'Congreso del Estado de Oaxaca', logo: '/logos/congreso-oaxaca.svg' };
  if (s.includes('cdmx') || s.includes('ciudad de mexico')) {
    return { label: 'Congreso de la Ciudad de México', logo: '/logos/congreso-cdmx.svg' };
  }
  return undefined;
}

export function camaraGrupo(c?: string): string {
  const s = (c ?? '').toLowerCase();
  if (s.includes('diputad')) return 'Diputados';
  if (s.includes('senad')) return 'Senado';
  if (!s) return 'Otro';
  return 'Congresos locales';
}

export function organoDe(
  camara?: string,
  contexto?: string,
  coleccion?: ColeccionArchivoOrgano,
): { label: string; icono: string; tono: TonoOrgano } {
  const c = (camara ?? '').trim();
  const s = c.toLowerCase();

  // Casos judiciales: SIEMPRE atribuir al tribunal real; nunca dejar que el resumen
  // (p. ej. "Edomex" o "CDMX") lo reasigne a un congreso local.
  if (coleccion === 'casos' || ES_ORGANO_JUDICIAL_RE.test(c)) {
    return { label: c || 'Poder Judicial', icono: 'scale', tono: 'blue' };
  }

  // Anuncios públicos: atribuir a la dependencia/institución real, nunca a un congreso local por menciones en el resumen.
  if (coleccion === 'anuncios') {
    return { label: c || 'Institución pública', icono: 'building', tono: 'violet' };
  }

  // En legislación, respetar cámaras federales antes de buscar congresos locales en el contexto.
  if (s.includes('diputad')) return { label: 'Cámara de Diputados', icono: 'landmark', tono: 'green' };
  if (s.includes('senad')) return { label: 'Cámara de Senadores', icono: 'landmark', tono: 'amber' };

  const local = congresoLocalDetectado(camara, contexto);
  if (local) return { label: local.label, icono: 'map-pin', tono: 'slate' };
  if (s.includes('ejecutiv') || s.includes('presidencia') || s.includes('secretar')) {
    return { label: 'Poder Ejecutivo', icono: 'building', tono: 'violet' };
  }
  if (!s) return { label: 'Legislativo', icono: 'landmark', tono: 'slate' };
  return { label: c, icono: 'map-pin', tono: 'slate' };
}

export function logoDeOrgano(
  camara?: string,
  contexto?: string,
  coleccion?: ColeccionArchivoOrgano,
): string | undefined {
  const s = textoNormalizado(camara);
  if (coleccion === 'casos' || ES_ORGANO_JUDICIAL_RE.test(camara ?? '')) {
    if (s.includes('corte') || s.includes('scjn')) return '/logos/scjn.png';
    return '/logos/pjf.svg';
  }
  if (coleccion !== 'anuncios' && !s.includes('diputad') && !s.includes('senad')) {
    const local = congresoLocalDetectado(camara, contexto);
    if (local) return local.logo;
  }
  if (!s) return undefined;
  if (s.includes('diputad')) return '/logos/camara-diputados.svg';
  if (s.includes('senad')) return '/logos/senado.jpg';
  if (s.includes('cdmx') || s.includes('ciudad de mexico')) return '/logos/congreso-cdmx.svg';
  if (s.includes('estado de mexico') || s.includes('edomex') || s.includes('mexiquense')) return '/logos/congreso-edomex.svg';
  if (s.includes('michoacan')) return '/logos/congreso-michoacan.png';
  if (s.includes('oaxaca')) return '/logos/congreso-oaxaca.svg';
  if (s.includes('chihuahua')) return '/logos/congreso-chihuahua.png';
  if (s.includes('queretaro')) return '/logos/congreso-queretaro.png';
  if (s.includes('yucatan')) return '/logos/congreso-yucatan.png';
  if (s.includes('guanajuato')) return '/logos/congreso-guanajuato.png';
  if (s.includes('campeche')) return '/logos/congreso-campeche.png';
  if (s.includes('quintana roo')) return '/logos/congreso-quintana-roo.svg';
  if (s.includes('corte') || s.includes('scjn')) return '/logos/scjn.png';
  if (s.includes('judicial') || s.includes('tribunal') || s.includes('juzgado')) return '/logos/pjf.svg';
  if (s.includes('presidencia')) return '/logos/presidencia.jpg';
  if (s.includes('economia')) return '/logos/economia.png';
  if (s.includes('educacion') || s.includes('sep')) return '/logos/sep.png';
  if (s.includes('cultura')) return '/logos/secretaria-cultura.svg';
  if (s.includes('salud')) return '/logos/secretaria-salud.png';
  if (s.includes('atdt') || s.includes('transformacion digital')) return '/logos/atdt.svg';
  if (s.includes('secihti') || s.includes('ciencia')) return '/logos/secihti.svg';
  return undefined;
}

export function jurisdiccionDe(camara?: string, coleccion?: ColeccionArchivoOrgano): string {
  if (coleccion === 'casos') {
    const s = textoNormalizado(camara);
    if (/suprema corte|scjn|circuito|distrito|tepjf|poder judicial de la federacion|tfja|tribunal federal|indautor|impi|sala superior|sala regional|sala especializada/.test(s)) {
      return 'Federal';
    }
    if (/tribunal superior|estado de|cdmx|ciudad de mexico/.test(s)) return 'Local';
    return 'Judicial';
  }
  const g = camaraGrupo(camara);
  if (g === 'Diputados' || g === 'Senado') return 'Federal';
  if (g === 'Congresos locales') return 'Local';
  return 'Institucional';
}
