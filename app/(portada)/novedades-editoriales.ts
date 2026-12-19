/** Source-verified notices for the homepage, not writes to the case, bill or commitments catalogs. */
export type NotaEditorial = {
  id: string;
  clase: 'legislacion' | 'anuncio' | 'casos-ia';
  fecha: string;
  fuente: string;
  fichaCaso?: string;
  equivalentes?: readonly string[];
  prioridadEditorial?: true;
  es: { titulo: string; resumen: string; etiqueta: string; estado: string };
  en: { titulo: string; resumen: string; etiqueta: string; estado: string };
};

export const notasEditoriales: readonly NotaEditorial[] = [
  {
    id: "diputados-art73-sil-5236152", clase: 'legislacion', fecha: '2026-12-15',
    fuente: 'https://sil.gobernacion.gob.mx/Librerias/pp_TramitesAnteriores.php?Asunto=5236152',
    es: { titulo: "Diputados estudiará otra reforma constitucional sobre IA", resumen: "La Comisión de Puntos Constitucionales recibió la propuesta de Lilia Aguilar Gil para dar al Congreso una facultad expresa para legislar sobre IA. Es distinta de la Ley General del Senado.", etiqueta: "Iniciativa · Artículo 73", estado: "Turnada a comisión" },
    en: { titulo: "Chamber committee to review separate constitutional AI proposal", resumen: "Lilia Aguilar Gil’s bill would expressly authorize Congress to legislate on AI. It was referred to the Chamber’s Constitutional Affairs Committee and is separate from the Senate’s General AI Bill.", etiqueta: "Bill · Article 73", estado: "Referred to committee" },
  },
  {
    id: "permanente-ia-electoral-sil-5236191", clase: 'legislacion', fecha: '2026-12-15',
    fuente: 'https://sil.gobernacion.gob.mx/Librerias/pp_TramitesAnteriores.php?Asunto=5236191',
    es: { titulo: "Proponen medidas contra el uso engañoso de IA electoral", resumen: "El punto de acuerdo de Fuensanta Guerrero pide detectar contenido engañoso y proteger a candidatas frente a la violencia política digital. El SIL indica que la Permanente no lo abordó.", etiqueta: "Punto de acuerdo · Comisión Permanente", estado: "No se abordó" },
    en: { titulo: "Proposal targets deceptive election AI", resumen: "Fuensanta Guerrero proposed detecting misleading campaign content and protecting women candidates from online political violence. The Permanent Commission did not take up the proposal.", etiqueta: "Motion · Permanent Commission", estado: "Not taken up" },
  },
  {
    id: "senado-inventario-ia-sil-5223276", clase: 'legislacion', fecha: '2026-12-08',
    fuente: 'https://sil.gobernacion.gob.mx/Librerias/pp_TramitesAnteriores.php?Asunto=5223276',
    es: { titulo: "Proponen un inventario abierto de IA federal", resumen: "La propuesta pide publicar fecha de implementación, estado operativo y última actualización de cada sistema. El plazo de 360 días empezaría solo si se aprueba el acuerdo.", etiqueta: "Punto de acuerdo · Senado", estado: "Turnado a Anticorrupción y Transparencia" },
    en: { titulo: "Senate proposal calls for a public federal AI inventory", resumen: "The motion would disclose each system’s implementation date, operating status and last update. Its 360-day deadline would start only if the motion were approved.", etiqueta: "Motion · Senate", estado: "Referred to committee" },
  },
  {
    id: 'ine-cg-2026-12-17-punto-21',
    clase: 'casos-ia',
    fecha: '2026-12-17',
    fichaCaso: 'sup-rap-214-2026',
    fuente: 'https://centralelectoral.ine.mx/2026/12/17/version-estenografica-de-la-sesion-ordinaria-del-consejo-general-del-ine-17-e-diciembre-de-2026/',
    es: {
      titulo: 'El INE modifica las reglas sobre IA e imagen de menores',
      resumen: 'El Consejo General aprobó cambios para exigir consentimiento y otras salvaguardas al simular la presencia de menores reconocibles en actos proselitistas. También precisó cómo retirar el consentimiento.',
      etiqueta: 'Seguimiento · SUP-RAP-214/2026',
      estado: 'Aprobado por el INE',
    },
    en: {
      titulo: 'INE revises rules on AI and children’s images in campaigns',
      resumen: 'The council approved changes requiring consent and other safeguards for digital depictions of identifiable children at campaign events. It also clarified how consent can be withdrawn.',
      etiqueta: 'Follow-up · SUP-RAP-214/2026',
      estado: 'Approved by INE',
    },
  },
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
    prioridadEditorial: true,
    es: {
      titulo: 'El Senado turnó la iniciativa de Ley General de IA',
      resumen: 'El SIL registra el turno del 10 de diciembre a las comisiones unidas de Inteligencia Artificial y Estudios Legislativos. El turno no implica aprobación.',
      etiqueta: 'Iniciativa · Gaceta 165643',
      estado: 'Turnada a comisiones',
    },
    en: {
      titulo: 'Senate refers General AI Bill to committee',
      resumen: 'The legislative record confirms a December 10 referral to the joint AI and Legislative Studies committees. The referral is not approval.',
      etiqueta: 'Bill · Gazette 165643',
      estado: 'Referred to committee',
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
