import photoCredits from '../data/anuncio-foto-creditos.json' with { type: 'json' };
import curatedContext from '../data/anuncio-foto-contexto.json' with { type: 'json' };

type ContextKey = keyof typeof photoCredits;
const contexts = curatedContext as Record<string, string>;

const THEMES: ReadonlyArray<readonly [string, RegExp]> = [
  ['nanshan', /nanshan.*shenzhen|shenzhen.*nanshan/i],
  ['cicese', /\bcicese\b/i],
  ['toluca', /(?:poder judicial|tribunal).*estado de m[eé]xico/i],
  ['diagnostico', /mastograf|tomograf|diagn[oó]stic|imagen con ia|medical imag|screening|radiolog|scan(?:ner)?/i],
  ['campo', /agr[ií]col|agricult|irrigation|riego|agropecu/i],
  ['robotica', /quir[oó]fano|cirug[ií]a|surgery|surgical rob/i],
  ['telemedicina2', /telemedicina|salud digital|telemedicine|digital health/i],
  ['hospital', /hospital|salud|medicamento|cl[ií]nic|health|medical|medicine|imss|issste/i],
  ['aduana', /aduana|customs/i],
  ['carretera', /carretera|baches|pothole/i],
  ['ine', /instituto nacional electoral|\bine\b|elecciones|elections/i],
  ['audio', /doblaje|clonaci[oó]n de voz|actores de voz|dubbing|voice cloning/i],
  ['privacidad2', /privacidad|protecci[oó]n de datos|anonimizaci[oó]n|datos personales|identidad|privacy|personal data|identity|anonym/i],
  ['senado', /senado|senate/i],
  ['diputados', /diputados|congreso de la uni[oó]n|chamber of deputies/i],
  ['corte', /tribunal|juzgad|judicial|suprema corte|supreme court/i],
  ['unam', /\bunam\b/i],
  ['aula', /educaci[oó]n|capacitaci[oó]n|convocatoria|formaci[oó]n|education|training|students/i],
  ['servidores', /c[oó]mputo|centros? de datos|data cent(?:er|re)|infraestructur|semiconductor|computing|\bchip\b|nvidia|\bllm\b/i],
  ['sre', /relaciones exteriores|foreign ministry|cooperaci[oó]n internacional/i],
  ['monterrey', /nuevo le[oó]n|monterrey/i],
  ['palacio', /presidencia|palacio nacional|national palace/i],
];

export function anuncioContexto(id: string, title: string, institution?: string) {
  const picks = [
    Object.hasOwn(contexts, id) ? contexts[id] : undefined,
    ...THEMES.filter(([, pattern]) => pattern.test(title || '')).map(([key]) => key),
    ...THEMES.filter(([, pattern]) => pattern.test(institution || '')).map(([key]) => key),
  ];
  const key = picks.find((k): k is ContextKey => !!k && Object.hasOwn(photoCredits, k));
  return key ? { ...photoCredits[key], src: `/anuncios/fotos/${key}.webp` } : undefined;
}

/** Only link to identified galleries/article photos; a link is not a license to republish. */
export const coberturaFotografica: Readonly<Record<string, string>> = {
  qXE6CKHfxnfQxYoI5zLi: 'https://www.jornada.com.mx/noticia/2026/11/18/politica/sheinbaum-visita-el-hospital-popular-del-distrito-de-nanshan-en-china',
  jZJp5kvsvuePsPb5kZpB: 'https://www.nmas.com.mx/politica/sheinbaum-se-reune-con-greg-brockman-presidente-y-cofundador-de-openai/',
  jB1tJLdWkVcbuuKrDNYk: 'https://todos.cicese.mx/labscia/',
};

const knownUnsuitableAsset: Readonly<Record<string, string>> = {
  hTPUwTzbgmEXlJZBjqTf: 'cached-f504984c112838d3.jpg',
  '6mkzdm2XyTNSVkz5XzZR': 'cached-c9a57cff247009ba.png',
  Xa4zYxHO8cEvPGWEHima: 'cached-c9a57cff247009ba.png',
  FVSklDJl2WqtFIHveuMx: 'cached-e1fab41af9086cc4.jpg',
  BmUuyXqiBrWIi29aTS0g: 'cached-c9a57cff247009ba.png',
  SLwOfsAvZBowHJ6AKkoz: 'cached-25230c57470d7250.jpg',
};

export function anuncioPhoto(value: unknown, id?: string): string | undefined {
  if (typeof value !== 'string' || !value || /[\u0000-\u0020\u007f]/.test(value)) return;
  if (/^\/(?![\\/])[^\\]+$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) {
      // A known publisher logo, generic graphic or mismatched image is not a news photo.
      if (id && Object.hasOwn(knownUnsuitableAsset, id) &&
          url.hostname === 'storage.googleapis.com' &&
          url.pathname.endsWith(`/${id}/${knownUnsuitableAsset[id]}`)) return;
      return url.href;
    }
  } catch { /* A missing or invalid photo may have a relevant licensed alternative. */ }
}
