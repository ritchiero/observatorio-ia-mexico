/** Source-verified notices for the homepage, not writes to the case, bill or commitments catalogs. */
export type NotaEditorial = {
  id: string;
  clase: 'legislacion' | 'anuncio' | 'casos-ia';
  fecha: string;
  fuente: string;
  fichaCaso?: string;
  equivalentes?: readonly string[];
  es: { titulo: string; resumen: string; etiqueta: string; estado: string };
  en: { titulo: string; resumen: string; etiqueta: string; estado: string };
};

export const notasEditoriales: readonly NotaEditorial[] = [
  {
    id: 'sjf-2033106-2033107',
    fichaCaso: 'ad-241-2025-ia-accesibilidad',
    clase: 'casos-ia',
    fecha: '2026-12-11T16:23:00Z',
    fuente: 'https://www.scjn.gob.mx/sites/default/files/comunicacion_digital/2026-12/Tesis_publicacion_semanal_11_12_2026.pdf#page=72',
    es: {
      titulo: 'Dos tesis sobre el uso judicial de IA',
      resumen: 'El tribunal admite adaptar una sentencia a audio y exige explicar cómo intervino la IA y cómo se revisó el resultado.',
      etiqueta: 'Tesis aisladas · 2033106 y 2033107',
      estado: 'Amparo directo 241/2025',
    },
    en: {
      titulo: 'Two judicial theses on the use of AI',
      resumen: 'From the same case: AI can make an audio version of a ruling, and courts must disclose its role and explain how they reviewed the output.',
      etiqueta: 'Nonbinding theses · 2033106 and 2033107',
      estado: 'Direct amparo 241/2025',
    },
  },
  {
    id: 'senado-gaceta-165643',
    clase: 'legislacion',
    fecha: '2026-12-10',
    fuente: 'https://sil.gobernacion.gob.mx/Librerias/pp_TramitesAnteriores.php?Asunto=5233098',
    equivalentes: ['sil-senado-5233098', 'https://www.senado.gob.mx/66/gaceta_del_senado/documento/165643'],
    es: {
      titulo: 'Ley General de IA: turnada a comisiones unidas',
      resumen: 'Publicada en Gaceta del Senado 165643 el 10 de diciembre de 2026. El SIL registra turno por acuerdo de Mesa Directiva a Comisiones Unidas de IA y de Estudios Legislativos (sin dictamen posterior verificado).',
      etiqueta: 'Iniciativa · Gaceta 165643',
      estado: 'Turnada (10 dic)',
    },
    en: {
      titulo: 'General AI Bill referred to joint Senate committees',
      resumen: 'Published in Senate Gazette 165643 on December 10, 2026. The SIL records referral by Mesa Directiva agreement to the Joint Committees on AI and Legislative Studies (no later action verified).',
      etiqueta: 'Bill · Gazette 165643',
      estado: 'Referred (Dec 10)',
    },
  },
  {
    id: 'jalisco-lpl-783-2026',
    clase: 'anuncio',
    fecha: '2026-12-11',
    fuente: 'https://compras.jalisco.gob.mx/requisition/view/5035?operational_destiny_id=3',
    es: {
      titulo: 'Jalisco licita capacitación en IA',
      resumen: 'El calendario fijó el 11 de diciembre para abrir propuestas de formación para el Servicio Estatal Tributario. El fallo está previsto para el 28.',
      etiqueta: 'Licitación · LPL 783/2026',
      estado: 'Sin fallo publicado al 11 dic',
    },
    en: {
      titulo: 'Jalisco seeks bids for AI training',
      resumen: 'The procurement schedule set December 11 for opening bids to train State Tax Service staff. The award decision is scheduled for December 28.',
      etiqueta: 'Procurement · LPL 783/2026',
      estado: 'No award published as of Dec 11',
    },
  },
];
