const palettes = [
  ['#8fa4db', '#615b8e', '#27283f', '#e7a4bf'],
  ['#7fc6db', '#67975d', '#28644d', '#d7dc68'],
  ['#a6c9c5', '#387d80', '#23506c', '#e4d298'],
  ['#a6addb', '#4e6298', '#333866', '#c6deff'],
  ['#e1ae8d', '#a86162', '#65374b', '#ffd383'],
  ['#b9be94', '#617d56', '#37534e', '#d5cb78'],
  ['#becb79', '#567c5d', '#254f45', '#aadad8'],
  ['#c6bed8', '#826d91', '#524168', '#f1cfc2'],
  ['#a8bfce', '#576e87', '#243955', '#baddc5'],
] as const;

type Spec = readonly [motif: string, palette: number, path: string, detail: string];

const briefs: Record<string, Spec> = {
  LmjCcmsxiufJLEd7HbKt: ['distorted-frame', 0, 'M51 49H230V193H51ZM51 77H230M72 62h2m12 0h2m12 0h2M141 86c-29 0-52 19-52 43h22m-19 13c8 15 27 26 49 26 29 0 52-19 52-43h-28m27-14c-8-15-28-25-51-25m-10 15c-23 0-42 15-42 34h27m-18 13c7 12 24 20 44 20s38-14 38-33h-24', 'M29 96H253M29 122H253M29 171H253M162 32v179'],
  Ocn8xpPRIeFV3jQVJMiy: ['mobile-signal', 1, 'M116 28H179Q192 28 192 41V208Q192 222 179 222H116Q103 222 103 208V41Q103 28 116 28ZM103 57h89m-89 133h89m-58 15h26M130 110q18-19 36 0m-30 9q12-12 24 0m-17 9q5-5 10 0M214 82q34 31 0 63M228 67q52 47 0 94', 'M54 57h40m-30 21h30m-36 112h36M208 190h43'],
  Q8f10SLFPMZHh1owFshb: ['biometric-ridges', 2, 'M87 114c0-61 123-61 123 0 0 35-9 64-32 83M104 184c12-22 13-39 13-68 0-36 64-36 64 0 0 29-12 57-29 73M124 169c7-13 9-39 9-52 0-17 31-17 31 0 0 24-9 49-24 62M93 172c10-12 10-36 10-56 0-54 93-54 93 0 0 34-13 62-31 82M73 87c23-48 103-60 146-17M77 134c0 23-3 31-11 43', 'M43 48h45m-45 0v38m198-38h-45m45 0v38M43 213h45m-45 0v-38m198 38h-45m45 0v-38'],
  gF5Lr3keUEea19EyX6tG: ['linked-identities', 3, 'M53 65H219V183H53ZM53 92H219M93 106a17 17 0 1 0 0 34 17 17 0 1 0 0-34m-26 58q26-31 52 0m17-50h62m-62 14h46m-46 14h57m-57 14h35m20 36h47v-48h-12', 'M29 51H250M27 194H253M40 68v111m196-110v66'],
  FY3sSRFJ3Uqcxuvw7pEY: ['amended-section', 4, 'M86 35h79l28 28v142H86ZM165 35v28h28m-86 22h64m-64 16h64m-64 16h47m-47 16h34m-34 39h64m-64 15h45M125 147h78m-20-14v28m-13-14h26', 'M57 44v151m168-151v151m-14-30h29m-29 15h29'],
  '0QUD4bRUHIALKV9FwGKI': ['judicial-canopy', 5, 'M60 96L147 47l87 49H60Zm9 12h156m-153 86h150m-163 13h175M89 114v72m36-72v72m45-72v72m36-72v72M139 79h16', 'M59 121H231m-172 35h172m-172 23h172'],
  'sup-rap-214-2026': ['ballot-frame', 6, 'M83 118h128l18 23v55H66v-55Zm-17 25h163m-109-13h54M120 39l81 18-18 72-81-17Zm10 46 13 17 29-25', 'M46 96h195m-196 92h26m156 0h20M94 39v50m123-46v53'],
  cmTvpO8mBW2CGPAWAEpR: ['legislative-trace', 5, 'M44 54H147V195H44ZM62 78h64m-64 18h49m-49 18h62m-62 18h53m-53 18h47m49-73h50v47h42m-92 28h51v41h41m-94-74h27m25-44a6 6 0 1 0 0 12 6 6 0 0 0 0-12m42 43a6 6 0 1 0 0 12 6 6 0 0 0 0-12', 'M53 181h68M221 142h27m-27 19h27m-27 20h27'],
  I7kcLzySTz0OMhBTSUQW: ['judgment-lines', 7, 'M57 57H223V180H57ZM76 80h125m-125 21h100m-100 21h124m-124 21h69m33 4 13 12 18-22m-41 53h57', 'M39 45H242M39 197H242M83 42v14m96-14v14'],
  nlQzwbN16EyU228aoF9s: ['ink-halftone', 4, 'M53 61h169v129H53Zm29 98c16-64 35-74 74-66 23 5 1 54 36 64M82 159c24-4 40-23 53-25 16-2 25 14 41 10m-33-47c11 10 18 14 32 12m-53-11-12 18m99-66 20-15 11 13-16 20', 'M48 83H227M48 115H227M48 147H227M48 179H227'],
  YpzvUa4RIR8skRZWUMwh: ['split-video', 0, 'M56 59h182v119H56Zm43 15v89m95-89v89m-61-63 35 18-35 18ZM56 192h182m-160 0v12m135-12v12', 'M62 86h30m-30 23h30m-30 23h30m110-46h30m-30 23h30m-30 23h30'],
  '49F1scXdQkh2vBggWsMr': ['signal-intercept', 8, 'M40 128h25l12-34 15 62 18-44 14 16h24l15-56 17 79 11-24h51M65 73h134v108H65ZM203 61l18-18m-18 148 18 18M55 83l-13-13m13 101-13 13', 'M40 117h204M40 144h204M73 193h118'],
  po0SZI5n0oFBakx7KS00: ['notebook-pixels', 3, 'M66 42h126v156H66Zm22 0v156m-32-136h20m-20 27h20m-20 27h20m-20 27h20m-20 27h20m30-95h55m-55 19h55m-55 19h41m-41 19h32m56-16h17v17h-17zm20 23h13v13h-13zm-32 15h15v15h-15z', 'M196 68h38m-38 14h24m-119 89h70'],
  O14s7nZyZPz0Ux0HC2XV: ['four-safeguards', 2, 'M141 51l76 43v86l-76 43-76-43V94Zm0 0v172m-76-86h152m-76-43 43 43-43 43-43-43Z', 'M47 94h191m-191 86h191m-173-14h152'],
  GsEzorY2IbIJtW7xCt8p: ['transaction-network', 1, 'M141 123 79 73l112 2 51 53-53 58-101-5-35-52 88-6Zm0 0 50-48m-50 48 48 63m-48-63-53 58m53-58 101 5M79 73l-26 56m138-54 51 53m-154 53 101 5M133 123a8 8 0 1 0 16 0 8 8 0 0 0-16 0', 'M38 62h215m-215 138h215M141 49v34'],
  '5IWpmjAmuhVdesrbG3Al': ['reviewed-draft', 7, 'M78 34h91l24 25v142H78Zm91 0v25h24M99 76h73m-73 16h73m-73 16h43m-43 47h29m-29 16h57m11-42 39-36 12 13-39 37-17 5Z', 'M61 51v140m150-47v47m-111-68h51'],
  Ksu4Alna0E4IXJu2frDx: ['exam-sheet', 8, 'M71 40h133v161H71Zm17 24h98m-98 16h56m-55 23h17v17H89Zm0 32h17v17H89Zm0 32h17v17H89Zm34-56h54m-54 32h54m-54 32h54m-83-34 6 7 13-15', 'M60 50v136m159-136v136m15-72h-19'],
  YYM004raeDDyy4eCxuHG: ['calculation-register', 6, 'M64 53h158v143H64Zm0 50h158m-104 0v93m51-93v93M64 134h158M64 164h158m30-86h51m20-7h35m-115 49h14m-7-7v14m40 23h15m36 27h12m-12 5h12', 'M46 40h194m-194 170h194M79 176h20'],
  mvUFbQG4Vou8zHVKDKBs: ['consent-mask', 4, 'M72 56h143v137H72Zm0 103 43-41 26 24 24-37 50 54m-123-62a12 12 0 1 0 24 0 12 12 0 0 0-24 0m-29 36h161m-161 9h161', 'M54 52h20m-20 0v22m178-22h-20m20 0v22M54 202h20m-20 0v-22m178 22h-20m20 0v-22'],
  yZmMwc4LtTSwjxirJLuZ: ['avatar-mesh', 3, 'M143 40l48 25 22 52-18 54-52 32-52-32-18-54 22-52Zm0 0-22 64 22 99 22-99ZM95 65l70 39 48 13-92-13-48 13 70 36 70-36M91 171l52-18 52 18', 'M58 117h172M143 28v188m-88-34h174'],
  AAA2mbIKed25Hs8Nkv9f: ['statute-brackets', 5, 'M108 55H76v130h32m67-130h32v130h-32m-56-92h51m-51 21h34m-34 21h53m-53 21h39M47 71h18m-18 99h18m152-99h18m-18 99h18', 'M52 94h13m-13 20h13m-13 21h13m152-41h13m-13 20h13m-13 21h13'],
  D0YWuWHjUKj45sISuZmW: ['ethics-compass', 7, 'M143 48a77 77 0 1 0 0 154 77 77 0 0 0 0-154Zm-39 116 24-55 55-24-24 55Zm24-55 31 31m-16-92v19m0 116v19m-77-77h19m116 0h19', 'M54 125h176M143 36v178'],
  o1LJhZ9OjpenfPkWysq1: ['definition-calipers', 2, 'M65 73h152v100H65Zm17 5v18m15-18v10m15-10v18m15-18v10m15-10v18m15-18v10m15-10v18m15-18v10m15-10v18M89 131h105m-95-10-10 10 10 10m85-20 10 10-10 10', 'M47 56h187m-187 134h187M65 118h152'],
};
const archive: Spec = ['archive', 8, 'M66 57h157v132H66Zm0 22h157m-136 27h81m-81 19h115m-115 19h78m-78 19h94', 'M49 46h190m-190 153h190'];

export function precedentArt(id: string, theme: string) {
  const seed = Array.from(id).reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 0);
  const [motif, index, path, detail] = Object.hasOwn(briefs, id) ? briefs[id] : archive;
  const thematic = theme === 'privacidad' ? 2 : /deepfake|violencia/.test(theme) ? 0 : seed % palettes.length;
  return {
    motif, path, detail, seed: seed % 997,
    palette: palettes[motif === 'archive' ? thematic : index],
    light: [85 + seed % 215, 34 + Math.floor(seed / 13) % 115],
  };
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
