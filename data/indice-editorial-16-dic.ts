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
  fecha: '2026-12-10T12:00:00.000Z',
  status: 'turnada',
  estatus: 'turnada',
  comision: 'Comisiones Unidas de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México y de Estudios Legislativos',
  tipo: 'ley_federal',
  categoriaTema: 'regulacion_general',
  tematicas: ['regulacion_general'],
  temas: ['regulacion_general'],
  descripcion: 'Proyecto publicado en la Gaceta del Senado núm. 165643 el 10 de diciembre de 2026. De acuerdo con el SIL (asunto 5233098), el turno se publicó en la Gaceta Parlamentaria de la Cámara de Senadores del 10 de diciembre de 2026, por acuerdo de la Mesa Directiva, a las Comisiones Unidas de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México y de Estudios Legislativos (dictamina). No se ha verificado ningún dictamen, votación ni trámite posterior a esa fecha.',
  urlGaceta: gaceta165643,
  urlPDF: pdf165643,
  fuentes: [
    { titulo: 'Gaceta del Senado · 165643', url: gaceta165643, tipo: 'gaceta' },
    { titulo: 'SIL · Trámites del asunto 5233098', url: sil5233098, tipo: 'oficial' },
    { titulo: 'Proyecto de decreto · PDF oficial', url: pdf165643, tipo: 'gaceta' },
  ],
  eventos: [
    {
      fecha: '2026-12-10T12:00:00.000Z',
      tipo: 'turnado_comision',
      descripcion: 'Turno publicado en la Gaceta del Senado del 10 de diciembre de 2026, por acuerdo de la Mesa Directiva, a las Comisiones Unidas de Análisis, Seguimiento y Evaluación sobre la Aplicación y Desarrollo de la Inteligencia Artificial en México y de Estudios Legislativos (dictamina).',
      fuente: sil5233098,
    },
  ],
};
type Row = Record<string, unknown>;
const proponentes: Record<string, { proponente: string; partido: string }> = {
  '1LRy6P4Po9DZcgkCQlBy': { proponente: 'Gildardo Pérez Gabino', partido: 'Movimiento Ciudadano' },
  'AA7ZEzC6hYaTtZ1SbPKd': { proponente: 'Juan Ángel Flores Bustamante', partido: 'Morena' },
  'R8IVVwHz8HXInsD3YzFH': { proponente: 'Francisco Amadeo Espinosa Ramos', partido: 'PT' },
};
export function indexarIniciativas(items: readonly Row[]): Row[] {
  const records = items.map((i) => {
    if (i.id === iniciativaDiciembre.id) {
      return { ...i, ...iniciativaDiciembre };
    }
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
