// Art-directed images; Rompehielos uses the two works at issue, credited in the case records.
const images: Record<string, string> = {
  'ad-558-2026-rompehielos': 'rompehielos-midjourney',
  'ad-566-2026-rompehielos': 'rompehielos-gpt4o',
  'ad-241-2025-ia-accesibilidad': 'audio-accessibility',
  'sx-jg-200-2025': 'verified-citations',
  'sup-rep-893-2024': 'election-verification',
  'sre-psl-19-2025': 'synthetic-disclosure',
  'sre-psd-15-2025': 'image-provenance',
  LmjCcmsxiufJLEd7HbKt: 'distorted-frame',
  Ocn8xpPRIeFV3jQVJMiy: 'mobile-signal',
  Q8f10SLFPMZHh1owFshb: 'biometric-ridges',
  gF5Lr3keUEea19EyX6tG: 'linked-identities',
  FY3sSRFJ3Uqcxuvw7pEY: 'amended-section',
  '0QUD4bRUHIALKV9FwGKI': 'judicial-canopy',
  'sup-rap-214-2026': 'ballot-frame',
  cmTvpO8mBW2CGPAWAEpR: 'legislative-trace',
  I7kcLzySTz0OMhBTSUQW: 'judgment-lines',
  nlQzwbN16EyU228aoF9s: 'ink-halftone',
  YpzvUa4RIR8skRZWUMwh: 'split-video',
  '49F1scXdQkh2vBggWsMr': 'signal-intercept',
  po0SZI5n0oFBakx7KS00: 'notebook-pixels',
  O14s7nZyZPz0Ux0HC2XV: 'four-safeguards',
  GsEzorY2IbIJtW7xCt8p: 'transaction-network',
  '5IWpmjAmuhVdesrbG3Al': 'reviewed-draft',
  Ksu4Alna0E4IXJu2frDx: 'exam-sheet',
  YYM004raeDDyy4eCxuHG: 'calculation-register',
  mvUFbQG4Vou8zHVKDKBs: 'consent-mask',
  yZmMwc4LtTSwjxirJLuZ: 'avatar-mesh',
  AAA2mbIKed25Hs8Nkv9f: 'statute-brackets',
  D0YWuWHjUKj45sISuZmW: 'ethics-compass',
  o1LJhZ9OjpenfPkWysq1: 'definition-calipers',
};

export function precedentArt(id: string): string {
  return Object.hasOwn(images, id) ? images[id] : 'archive';
}

// Display headlines only; the catalogue and case detail retain the source title.
const titles: Record<string, readonly [es: string, en: string]> = {
  LmjCcmsxiufJLEd7HbKt: ['Amparo por omisión legislativa frente a los deepfakes', 'Amparo over a legislative gap on deepfakes'],
  Ocn8xpPRIeFV3jQVJMiy: ['Registro de una línea celular sin biométricos', 'Registering a mobile line without biometrics'],
  Q8f10SLFPMZHh1owFshb: ['Suspensión provisional contra la CURP biométrica', 'Provisional suspension of biometric CURP requirements'],
  gF5Lr3keUEea19EyX6tG: ['Suspensión definitiva contra la CURP biométrica', 'Definitive suspension of biometric CURP requirements'],
  FY3sSRFJ3Uqcxuvw7pEY: ['Jalisco tipifica los deepfakes sexuales', 'Jalisco criminalizes sexual deepfakes'],
  '0QUD4bRUHIALKV9FwGKI': ['Impugnación de la reforma de Zacatecas sobre IA e infancia', 'Challenge to Zacatecas’s reform on AI and children'],
  'sup-rap-214-2026': ['IA e imagen de menores en propaganda electoral', 'AI and children’s images in election advertising'],
  cmTvpO8mBW2CGPAWAEpR: ['Iniciativa Dorantes sobre el uso de IA en amparo', 'Dorantes bill on the use of AI in amparo'],
  I7kcLzySTz0OMhBTSUQW: ['Condena reportada por violencia sexual digital con IA', 'Reported conviction for AI-enabled sexual abuse'],
  nlQzwbN16EyU228aoF9s: ['Andrea Chávez y la imagen sexualizada con IA', 'Andrea Chávez and an AI-generated sexualized image'],
  YpzvUa4RIR8skRZWUMwh: ['Alana Flores: denuncia por un deepfake íntimo', 'Alana Flores: reported intimate deepfake'],
  '49F1scXdQkh2vBggWsMr': ['Extorsión con deepfakes contra políticos', 'Deepfake extortion targeting politicians'],
  po0SZI5n0oFBakx7KS00: ['Deepfakes contra alumnas de secundaria en Zacatecas', 'Deepfakes targeting schoolgirls in Zacatecas'],
  O14s7nZyZPz0Ux0HC2XV: ['Jurisprudencia: estándares para el uso judicial de IA', 'Binding precedent on safeguards for judicial AI'],
  GsEzorY2IbIJtW7xCt8p: ['Fraude financiero con deepfakes de funcionarios', 'Financial fraud using deepfakes of officials'],
  '5IWpmjAmuhVdesrbG3Al': ['Investigación disciplinaria por presunto uso de IA en sentencias', 'Disciplinary case over alleged AI use in judgments'],
  Ksu4Alna0E4IXJu2frDx: ['Amparo de una alumna de la UNAM por presunto uso de ChatGPT', 'UNAM student’s amparo over alleged ChatGPT use'],
  YYM004raeDDyy4eCxuHG: ['Jurisprudencia: IA para calcular garantías en amparo', 'Binding precedent on AI for calculating amparo security'],
  mvUFbQG4Vou8zHVKDKBs: ['Deepfakes en el IPN: proceso por violencia digital', 'IPN deepfakes: proceedings for digital abuse'],
  yZmMwc4LtTSwjxirJLuZ: ['Un avatar virtual ante el INDAUTOR', 'A virtual avatar before INDAUTOR'],
  AAA2mbIKed25Hs8Nkv9f: ['Sinaloa: violencia digital y definición penal de IA', 'Sinaloa: digital abuse and the criminal-law definition of AI'],
  D0YWuWHjUKj45sISuZmW: ['Tesis aislada: estándares éticos para el uso judicial de IA', 'Nonbinding ruling on ethical safeguards for judicial AI'],
  o1LJhZ9OjpenfPkWysq1: ['Quintana Roo: precisión de la definición penal de IA', 'Quintana Roo: precision of the criminal-law definition of AI'],
};

export function precedentTitle(id: string, locale: 'es' | 'en', original: string): string {
  return Object.hasOwn(titles, id) ? titles[id][locale === 'es' ? 0 : 1] : original;
}
