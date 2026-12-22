import type { Copy, Profile } from './perfiles-data';

type Measure = {
  code: Profile['code'];
  instrument: Copy;
  status: Copy;
  kind: 'proposal' | 'law' | 'tool';
  action: Copy;
  appliesTo: Copy;
  boundary: Copy;
  basis: Copy;
  href: string;
};
type Scenario = { id: string; tab: Copy; question: Copy; takeaway: Copy; measures: Measure[] };
const eu = 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727';
const navarro = 'https://sil.gobernacion.gob.mx/Archivos/Documentos/2026/12/asun_5220849_20261202_1796667994.pdf';
const bill: Copy = ['Iniciativa federal · Nadia Navarro','Federal bill · Nadia Navarro'];
const proposed: Copy = ['Propuesta · no es ley','Proposal · not law'];
const regulation: Copy = ['Reglamento · aplicación por fases','Regulation · phased application'];
const act: Copy = ['AI Act','AI Act'];

export const scenarios: Scenario[] = [
  { id:'puntuacion', tab:['Puntuación social','Social scoring'], question:['¿Puede una autoridad calificar a una persona por su conducta?','Can a public authority score someone based on their behaviour?'],
    takeaway:['Los dos textos ponen límites a la puntuación social perjudicial. La propuesta mexicana se dirige a autoridades federales; el reglamento europeo no se limita al sector público.','Both texts draw a line at harmful social scoring. The Mexican bill targets federal authorities; the EU regulation is not limited to the public sector.'],
    measures:[
      {code:'MX',instrument:bill,status:proposed,kind:'proposal',action:['Prohibiría la calificación social generalizada','Would ban generalized social scoring'],appliesTo:['Autoridades federales que usen IA para esa práctica.','Federal authorities using AI for this practice.'],boundary:['Cuando produzca trato perjudicial injustificado. La iniciativa no crea por sí misma una prohibición vigente.','Where it results in unjustified detrimental treatment. The bill is not itself an applicable ban.'],basis:['Artículo 17, fracción I','Article 17(I)'],href:navarro},
      {code:'UE',instrument:act,status:regulation,kind:'law',action:['Prohíbe determinados usos de puntuación social','Prohibits certain social-scoring practices'],appliesTo:['Quienes comercialicen, pongan en servicio o utilicen sistemas de IA para esa práctica, dentro del ámbito del reglamento.','Those placing systems on the market, putting them into service or using them for this practice within the regulation’s scope.'],boundary:['Cuando la puntuación derive en trato perjudicial fuera del contexto de los datos o injustificado o desproporcionado. No prohíbe cualquier puntuación.','When the score leads to detrimental treatment outside the data context or to unjustified or disproportionate treatment. It does not ban every form of scoring.'],basis:['Artículo 5.1.c','Article 5(1)(c)'],href:eu+'#art_5'}
    ]},
  { id:'pruebas',tab:['Pilotos supervisados','Supervised pilots'],question:['¿Puede un equipo probar IA antes de lanzarla?','Can a team test AI before launch?'],
    takeaway:['Un entorno supervisado y una herramienta técnica sirven para probar, pero no conceden por sí mismos un permiso para operar.','A supervised environment and a testing toolkit can both support trials, but neither is itself permission to operate.'],
    measures:[
      {code:'MX',instrument:bill,status:proposed,kind:'proposal',action:['Propone entornos de prueba voluntarios','Proposes voluntary testing environments'],appliesTo:['Participantes en los entornos previstos en la iniciativa federal.','Participants in the environments proposed in the federal bill.'],boundary:['La participación no eximiría de las leyes aplicables ni daría inmunidad.','Participation would not exempt participants from applicable law or grant immunity.'],basis:['Artículo 20','Article 20'],href:navarro},
      {code:'UE',instrument:act,status:regulation,kind:'law',action:['Prevé sandboxes regulatorios supervisados','Provides for supervised regulatory sandboxes'],appliesTo:['Estados miembros y proveedores que participen en un plan de pruebas.','Member States and providers participating under a testing plan.'],boundary:['El plazo para contar con al menos un sandbox nacional operativo es el 2 de agosto de 2027. Probar no equivale a certificarse ni a obtener permiso para comercializar.','At least one national sandbox must be operational by 2 August 2027. Testing is not certification or permission to market.'],basis:['Artículo 57 · texto consolidado','Article 57 · consolidated text'],href:eu+'#art_57'},
      {code:'SG',instrument:['AI Verify','AI Verify'],status:['Herramienta técnica · no es ley','Technical toolkit · not law'],kind:'tool',action:['Ofrece pruebas técnicas y de procesos','Offers technical tests and process checks'],appliesTo:['Organizaciones que evalúan sus sistemas de IA.','Organisations assessing their AI systems.'],boundary:['La herramienta no garantiza la ausencia de sesgos o riesgos. No es una autorización.','The toolkit does not guarantee freedom from bias or risk. It is not an authorization.'],basis:['Ficha oficial de IMDA · pp. 1–2','IMDA official fact sheet · pp. 1–2'],href:'https://www.imda.gov.sg/-/media/imda/files/news-and-events/media-room/media-releases/2023/06/7-jun---ai-annoucements---annex-a.pdf#page=2'}
    ]},
  { id:'inventario',tab:['Inventario público','Public inventory'],question:['¿Se publica qué sistemas usa el gobierno?','Is the government’s use of AI made public?'],
    takeaway:['México plantea un inventario federal abierto. El AI Act establece un registro de determinados usos de alto riesgo: no cubren el mismo universo ni tienen la misma fuerza jurídica.','The Mexican proposal calls for an open federal inventory. The AI Act sets out registration for certain high-risk uses. Their coverage and legal force are different.'],
    measures:[
      {code:'MX',instrument:['Inventario público de sistemas de IA','Public inventory of AI systems'],status:['Exhorto propuesto · no vinculante','Proposed nonbinding request'],kind:'proposal',action:['Pide publicar un inventario abierto','Calls for an open inventory'],appliesTo:['Sistemas de IA y decisión automatizada de la Administración Pública Federal.','AI and automated decision systems in the federal public administration.'],boundary:['El plazo propuesto es de 360 días naturales a partir de la aprobación del acuerdo. No demuestra que el inventario exista.','The proposed deadline is 360 calendar days after approval of the resolution. This does not establish that the inventory exists.'],basis:['SIL · sesión del 8 de diciembre','SIL · December 8 sitting'],href:'https://sil.gobernacion.gob.mx/Reportes/Sesion/ResultadoSesiones2.php?Camara=2&CveSesion=5222411&Cve_Leg=66&Fec_fin=31%2F08%2F2027&Origen=BS'},
      {code:'UE',instrument:act,status:regulation,kind:'law',action:['Prevé registro previo de determinados usos de alto riesgo','Provides for prior registration of certain high-risk uses'],appliesTo:['Autoridades públicas y quienes actúen por ellas cuando usen sistemas del anexo III sujetos al registro.','Public authorities and those acting on their behalf using Annex III systems subject to registration.'],boundary:['No es un inventario abierto de toda la IA pública: contempla excepciones y secciones de acceso restringido.','This is not an open inventory of all public-sector AI: it has exceptions and restricted sections.'],basis:['Artículos 49.3–49.5 y 71','Articles 49(3)–(5) and 71'],href:eu+'#art_49'}
    ]},
  { id:'deepfakes',tab:['Imágenes íntimas falsas','Intimate deepfakes'],question:['¿Qué pasa si alguien publica una imagen íntima falsa?','What happens when someone posts a fake intimate image?'],
    takeaway:['Retirar una imagen y avisar que fue manipulada son medidas distintas. Ninguna de estas dos fichas describe por sí sola toda la protección aplicable.','Removing an image and disclosing that it was manipulated are different measures. Neither card captures all applicable safeguards.'],
    measures:[
      {code:'US',instrument:['TAKE IT DOWN Act','TAKE IT DOWN Act'],status:['Ley federal · retiro de contenido','Federal law · takedown'],kind:'law',action:['Exige retirar la imagen tras una solicitud válida','Requires removal after a valid request'],appliesTo:['Plataformas cubiertas por la ley, para imágenes íntimas no consentidas comprendidas, incluidas ciertas falsificaciones digitales.','Covered platforms, for covered nonconsensual intimate images, including certain digital forgeries.'],boundary:['Dentro de 48 horas. La obligación no abarca todos los deepfakes.','Within 48 hours. The obligation does not cover all deepfakes.'],basis:['Sección 3 · Public Law 119–12','Section 3 · Public Law 119–12'],href:'https://www.govinfo.gov/content/pkg/PLAW-119publ12/html/PLAW-119publ12.htm'},
      {code:'UE',instrument:act,status:regulation,kind:'law',action:['Prevé avisar que el contenido fue generado o manipulado','Requires disclosure that content was generated or manipulated'],appliesTo:['Responsables del despliegue de IA que genere o manipule imagen, audio o video que constituya un deepfake.','Deployers of AI that generates or manipulates image, audio or video constituting a deepfake.'],boundary:['Es un deber de transparencia, con excepciones y reglas especiales. No es una orden de retiro ni sustituye otras normas.','This is a transparency duty, with exceptions and special rules. It is not a takedown order and does not replace other rules.'],basis:['Artículo 50.4','Article 50(4)'],href:eu+'#art_50'}
    ]}
];
