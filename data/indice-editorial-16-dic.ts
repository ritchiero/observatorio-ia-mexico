// Curated public corrections for the 16-Dec import. Source identities, not titles,
// determine equivalence. No raw Firestore record is overwritten or deleted.
export const gaceta165643 = 'https://www.senado.gob.mx/66/gaceta_del_senado/documento/165643';
const sil5233098 = 'https://sil.gobernacion.gob.mx/Librerias/pp_TramitesAnteriores.php?Asunto=5233098';
const pdf165643 = 'https://infosen.senado.gob.mx/sgsp/gaceta/66/3/2026-12-10-1/assets/documentos/Inic_GP_Conjuntas_Inteligencia_Artificial.pdf';
export const iniciativaDiciembre = {
  id: 'sil-senado-5233098',
  titulo: 'Que expide la Ley General para Regular y Fomentar el Uso de la Inteligencia Artificial en México',
  proponente: 'Comisión de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México',
  partido: '',
  camara: 'Senado',
  entidadFederativa: 'Federal',
  legislatura: 'LXVI',
  fecha: '2026-12-10T12:00:00.000Z', // Date of the gazette, not proof of introduction.
  status: 'sin_turno_confirmado',
  estatus: 'sin_turno_confirmado',
  tipo: 'ley_federal',
  categoriaTema: 'regulacion_general',
  tematicas: ['regulacion_general'],
  temas: ['regulacion_general'],
  descripcion: 'Proyecto publicado en la Gaceta del Senado núm. 165643 el 10 de diciembre de 2026. El SIL registró que no se abordó en esa sesión. No se ha verificado un turno posterior ni una aprobación. La fecha corresponde a la publicación en Gaceta, no a una presentación ante el Pleno.',
  urlGaceta: gaceta165643,
  urlPDF: pdf165643,
  fuentes: [
    { titulo: 'Gaceta del Senado · 165643', url: gaceta165643, tipo: 'gaceta' },
    { titulo: 'SIL · Trámites del asunto 5233098', url: sil5233098, tipo: 'oficial' },
    { titulo: 'Proyecto de decreto · PDF oficial', url: pdf165643, tipo: 'gaceta' },
  ],
  eventos: [],
};
type Row = Record<string, unknown>;
const proponentes: Record<string, { proponente: string; partido: string }> = {
  '1LRy6P4Po9DZcgkCQlBy': { proponente: 'Gildardo Pérez Gabino', partido: 'Movimiento Ciudadano' },
  'AA7ZEzC6hYaTtZ1SbPKd': { proponente: 'Juan Ángel Flores Bustamante', partido: 'Morena' },
  'R8IVVwHz8HXInsD3YzFH': { proponente: 'Francisco Amadeo Espinosa Ramos', partido: 'PT' },
};
export function indexarIniciativas(items: readonly Row[]): Row[] {
  const records = items.map((i) => {
    const p = proponentes[String(i.id)];
    return p ? { ...i, proponente: i.proponente || p.proponente, partido: i.partido || p.partido } : i;
  });
  const hasOfficialRecord = records.some((i) => i.id === iniciativaDiciembre.id ||
    i.urlGaceta === gaceta165643 || i.urlGaceta === sil5233098 || i.urlPDF === pdf165643);
  return hasOfficialRecord ? records : [iniciativaDiciembre, ...records];
}

export const anuncioReclasificado = 'pNpeZKnF3TLAcEsVcL6J';
const marcanetId = 'gVPwwqXwCwh8dsruE9Mq';
export function indexarAnuncio(row: Row): Row {
  return row.id === marcanetId && row.status === 'prometido'
    ? { ...row, status: 'operando' }
    : row;
}
export function indexarAnuncios(items: readonly Row[]): Row[] {
  return items.filter((a) => a.id !== anuncioReclasificado).map(indexarAnuncio);
}
