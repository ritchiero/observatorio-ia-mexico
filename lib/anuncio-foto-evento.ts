type EventPhoto = {
  href: string;
  source: string;
  sourceName: string;
  titleEs: string;
  titleEn: string;
  xPost?: string;
  xSource?: string;
  kind?: 'photo' | 'video';
};

/** Only verified event photos. Context photos are never used in their place. */
const photos: Readonly<Record<string, EventPhoto>> = {
  jZJp5kvsvuePsPb5kZpB: {
    href: 'https://x.com/Claudiashein/status/2120695275912118376/photo/1',
    source: 'https://x.com/Claudiashein/status/2120695275912118376',
    sourceName: 'Claudia Sheinbaum · X',
    titleEs: 'Claudia Sheinbaum y Greg Brockman en Palacio Nacional',
    titleEn: 'Claudia Sheinbaum and Greg Brockman at the National Palace',
    xPost: '2120695275912118376',
    kind: 'photo',
  },
  qXE6CKHfxnfQxYoI5zLi: {
    href: 'https://www.gob.mx/cms/uploads/press/main_image/324693/post_a83fc6f0-ad26-49b1-ad64-a7661b2404ed.jpeg',
    source: 'https://www.gob.mx/presidencia/prensa/muy-impresionante-presidenta-claudia-sheinbaum-tras-recorrido-por-el-hospital-popular-del-distrito-de-nanshan-en-shenzhen-china',
    sourceName: 'Presidencia de México',
    titleEs: 'Visita al Hospital Popular de Nanshan, Shenzhen',
    titleEn: 'Visit to Nanshan People’s Hospital, Shenzhen',
    xPost: '2122909946106818973',
    xSource: 'https://x.com/El_Universal_Mx/status/2122909946106818973',
    kind: 'video',
  },
  UznqCGi3V8SIATDWRwKl: {
    href: 'https://www.gob.mx/cms/uploads/press/main_image/324402/post_presidenta_CSP.jpeg',
    source: 'https://www.gob.mx/presidencia/prensa/presidenta-anuncia-inversion-de-250-mdd-de-la-empresa-brasilena-weg-en-hidalgo-se-crearan-6-mil-empleos-directos-e-indirectos',
    sourceName: 'Presidencia de México',
    titleEs: 'Presentación de la inversión de WEG en Hidalgo',
    titleEn: 'Announcement of WEG’s investment in Hidalgo',
    xPost: '2120882173490122843',
    xSource: 'https://x.com/Candelaria___/status/2120882173490122843',
    kind: 'video',
  },
  jB1tJLdWkVcbuuKrDNYk: {
    href: 'https://todos.cicese.mx/wp-content/uploads/2026/10/Boletin-52_Laboratorio-de-Supercomputo-e-IA_CICESE_1-scaled.jpg',
    source: 'https://todos.cicese.mx/labscia/',
    sourceName: 'Adrián Macías · CICESE',
    titleEs: 'Inauguración del Laboratorio de Supercómputo e IA del CICESE',
    titleEn: 'Opening of the CICESE Supercomputing and AI Laboratory',
  },
};

export function anuncioFotoEvento(id: string): EventPhoto | undefined {
  return Object.hasOwn(photos, id) ? photos[id] : undefined;
}
