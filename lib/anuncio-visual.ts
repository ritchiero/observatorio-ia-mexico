/** Original editorial art is thematic, never presented as documentary evidence. */
const ART = [
  ['diagnostico', /mastograf|tomograf|diagn[oó]stic|imagen con ia|medical imag|screening|radiolog|scan(?:ner)?/i],
  ['robotica', /rob[oó]tic|robot|automatizaci[oó]n agr[ií]cola/i],
  ['salud', /salud|hospital|medicamento|cl[ií]nic|health|medical|medicine|imss|issste/i],
  ['campo', /agr[ií]col|agricult|irrigation|riego|agropecu/i],
  ['infraestructura', /c[oó]mputo|centros? de datos|data cent(?:er|re)|infraestructur|inversi[oó]n|semiconductor|computing|investment|chip|nvidia|[^a-z]weg[^a-z]/i],
  ['privacidad', /privacidad|protecci[oó]n de datos|anonimizaci[oó]n|datos personales|identidad|privacy|personal data|identity|anonym/i],
  ['educacion', /educaci[oó]n|universidad|capacitaci[oó]n|aprendizaje|convocatoria|formaci[oó]n|estudiantes|education|training|university|students|scholarship/i],
  ['justicia', /judicial|justicia|tribunal|corte|juzgad|sentencia|court|justice|judgment/i],
  ['legislacion', /senado|diputados|congreso|gaceta|reforma|legislaci[oó]n|legislatur|senate|congress|chamber of deputies|legislation/i],
  ['servicios', /plataforma|aplicaci[oó]n|tr[aá]mite|chatbot|asistente|servicios? p[uú]blic|platform|application|assistant|public services/i],
] as const;

type Cover = (typeof ART)[number][0] | 'instituciones' | 'salud-digital';

const CURATED: Record<string, Cover> = {
  qXE6CKHfxnfQxYoI5zLi: 'robotica',
  jZJp5kvsvuePsPb5kZpB: 'salud-digital',
  UznqCGi3V8SIATDWRwKl: 'infraestructura',
  'imss-bienestar-equipos-imagen-ia-2026-11-11': 'diagnostico',
};

export function anuncioIllustration(id: string, title: string, institution?: string): string {
  const match = (value: string) => ART.find(([, pattern]) => pattern.test(value))?.[0];
  const cover = (Object.hasOwn(CURATED, id) ? CURATED[id] : undefined) ||
    match(title || '') || match(institution || '') || 'instituciones';
  return `/anuncios/editorial/${cover}.svg`;
}

export function anuncioPhoto(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value || /[\u0000-\u0020\u007f]/.test(value)) return;
  if (/^\/(?![\\/])[^\\]+$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* A missing or invalid photo uses the illustration. */ }
}
