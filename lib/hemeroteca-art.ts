// Curated art direction for the newest and most visible records.
const editorial: Readonly<Record<string, string>> = {
  "uso-de-ia-ante-el-tribunal-federal-de-conciliacion-y-arbitraje": "arbitration",
  "reforma-constitucional-ia-en-la-imparticion-de-justicia-art-17-cpeum": "constitution",
  "uso-de-ia-en-el-procedimiento-administrativo-lfpa-arts-18-a": "administrative-process",
  "uso-de-ia-en-el-juicio-contencioso-administrativo-federal-lfpca-arts": "administrative-court",
  "uso-de-ia-en-medios-de-impugnacion-electoral-lgsmime-art-6": "electoral-review",
  "transparencia-algoritmica-en-el-proceso-legislativo-reglamento-del-senado": "transparency",
  "uso-de-ia-en-el-proceso-penal-cnpp-arts-14-bis": "criminal-procedure",
  "uso-de-ia-en-el-proceso-laboral-ley-federal-del-trabajo": "labor-procedure",
  "uso-de-ia-en-el-proceso-penal-militar-codigo-militar-de": "military-justice",
  "uso-de-ia-en-juicios-mercantiles-codigo-de-comercio-arts-1055": "commerce",
  "uso-de-ia-en-procedimientos-civiles-y-familiares-cnpcyf": "family-law",
  "uso-de-ia-en-procedimientos-de-responsabilidad-administrativa-lgra": "accountability",
  "uso-de-ia-en-la-justicia-agraria-ley-agraria-arts-169": "agrarian",
  "iniciativa-uso-ia-juicio-amparo-dorantes": "amparo",
  "ley-general-para-la-regulacion-y-uso-etico-de-la-inteligencia": "ethics-regulation",
  "reformas-al-codigo-penal-de-la-cdmx-en-materia-de-usurpacion": "identity-theft",
  "iniciativa-de-reforma-a-la-ley-federal-del-trabajo-para-regular": "worker-protection",
  "proxima-ley-general-para-regular-y-fomentar-el-uso-de-la": "national-framework",
  "iniciativa-que-reforma-la-ley-federal-del-trabajo-para-regular-el": "workplace-monitoring",
  "ley-general-para-regular-y-fomentar-el-uso-de-la-inteligencia-155": "multipartisan",
  "iniciativa-que-reforma-la-fraccion-iv-del-articulo-30-de-la": "classroom-ai",
  "acuerdo-de-la-jucopo-para-crear-la-comision-especial-en-materia": "committee",
  "iniciativa-con-proyecto-de-decreto-por-el-que-se-reforma-la": "curriculum",
  "reforma-a-la-ley-general-de-educacion-del-estado-de-mexico": "local-education",
  "reforma-a-la-ley-de-educacion-del-estado-de-mexico-para": "higher-education",
  "reforma-al-articulo-61-de-la-ley-de-educacion-del-estado": "digital-literacy",
  "iniciativa-de-reforma-educativa-para-fomentar-el-uso-responsable-de-ia": "campus",
  "ley-general-para-regular-y-fomentar-el-uso-de-la-inteligencia": "neuro-rights",
  "punto-de-acuerdo-para-exhortar-a-la-junta-de-coordinacion-politica": "public-hearing",
  "primera-ley-de-inteligencia-artificial-del-senado-marco-integral-multipartidista": "integral-law",
  "que-se-solicita-incorporar-en-el-documento-renuncias-recaudatorias-drr-2027": "fiscal-policy",
};

// The title and tags here are the unlocalized source fields; the selected
// artwork is identical in ES and EN, regardless of filtering or sort order.
const subjects: ReadonlyArray<readonly [RegExp, readonly string[]]> = [
  [/neuroderech|neurotecnolog|actividad cerebral/, ['neuro-rights']],
  [/menor|ninez|infancia|adolescen|nin[oa]s|proteccion infantil/, ['child-protection']],
  [/contenido intimo|sexual|pornograf|violencia digital|proteccion a mujeres/, ['consent-safety']],
  [/identidad|usurpac|deepfake|falsific|imagen y voz|clonacion/, ['identity-theft', 'consent-safety']],
  [/electoral|elecciones|voto|candidat/, ['electoral-review']],
  [/amparo/, ['amparo']],
  [/agrari/, ['agrarian']],
  [/mercantil|codigo de comercio/, ['commerce']],
  [/justicia militar|penal militar/, ['military-justice']],
  [/penal|delito|sancion/, ['criminal-procedure', 'accountability']],
  [/conciliacion|arbitraje/, ['arbitration', 'labor-procedure']],
  [/educaci|estudi|docent|escuela|alfabetiz|universidad/, ['classroom-ai', 'curriculum', 'local-education', 'higher-education', 'digital-literacy', 'campus']],
  [/laboral|trabaj|empleo/, ['labor-procedure', 'worker-protection', 'workplace-monitoring']],
  [/salud|medic|clinica/, ['health']],
  [/propiedad intelectual|derechos? de autor|obra|creativ/, ['copyright']],
  [/datos|ciber|privacidad|seguridad inform/, ['cybersecurity', 'transparency']],
  [/fiscal|recaud|impuesto|presupuest/, ['fiscal-policy']],
  [/constituci/, ['constitution']],
  [/comision especial|exhort|comite|parlament/, ['committee', 'public-hearing']],
  [/responsabilidad administrativa|auditoria/, ['accountability', 'administrative-process']],
  [/transparen|supervision/, ['transparency', 'administrative-process']],
  [/tribunal|procedimiento|justicia|judicial/, ['administrative-court', 'administrative-process', 'amparo']],
  [/regulaci|ley general|innovaci|etica|riesgo/, ['ethics-regulation', 'national-framework', 'multipartisan', 'integral-law']],
];

export function archivoArt(ficha: { slug: string; titulo: string; tematicas?: string[] }): string {
  const assigned = Object.hasOwn(editorial, ficha.slug) ? editorial[ficha.slug] : undefined;
  if (assigned) return `/hemeroteca-art/${assigned}.webp`;
  const normalize = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ');
  const text = normalize(`${ficha.titulo} ${(ficha.tematicas ?? []).join(' ')}`);
  const options = subjects.find(([pattern]) => pattern.test(text))?.[1] ?? ['national-framework', 'integral-law', 'public-hearing'];
  let hash = 0;
  for (const char of ficha.slug) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return `/hemeroteca-art/${options[hash % options.length]}.webp`;
}
