// Resolución segura de enlaces en /historial y /en/historial.
// Evita enlazar fichas retiradas, ocultas o eliminadas del catálogo público
// (que llevarían a 404 / "Iniciativa no encontrada") y redirige alias canónicos.

import { aliasCaso241, caso241 } from '../data/casos-ia-editoriales.ts';
import { anuncioReclasificado, iniciativaDiciembre } from '../data/indice-editorial-16-dic.ts';

export interface CatalogoIdsPublicos {
  anuncios: ReadonlySet<string>;
  iniciativas: ReadonlySet<string>;
  casos: ReadonlySet<string>;
}

export interface ActividadEnlaceInput {
  tipo?: string;
  descripcion?: string;
  estadoEditorial?: string;
  anuncioId?: string;
  anuncioTitulo?: string;
  iniciativaId?: string;
  iniciativaTitulo?: string;
  casoId?: string;
  casoNombre?: string;
}

export type EnlaceActividadResuelto =
  | {
      kind: 'link';
      href: string;
      label: string;
    }
  | {
      kind: 'withdrawn';
      motivo: string;
      hrefAlterno: string;
      labelAlterno: string;
    };

const RETIRADA_DESC_RE =
  /\b(ficha retirada|registro retirado|retirad[ao]\s+tras|reclasific[oó]|clasific[oó].*como caso judicial|eliminad[ao]\s+del\s+cat[aá]logo)\b/i;

export function esRegistroRetiradoEnBitacora(item: ActividadEnlaceInput): boolean {
  if (item.estadoEditorial === 'retractado') return true;
  const desc = String(item.descripcion ?? '');
  if (item.tipo === 'correccion' && RETIRADA_DESC_RE.test(desc)) return true;
  if (RETIRADA_DESC_RE.test(desc)) return true;
  return false;
}

function withdrawnResult(locale: 'es' | 'en'): EnlaceActividadResuelto {
  const en = locale === 'en';
  return {
    kind: 'withdrawn',
    motivo: en
      ? 'Record withdrawn from the public catalog after editorial review (kept in this log for traceability).'
      : 'Registro retirado del catálogo público tras revisión editorial (conservado en la bitácora por trazabilidad).',
    hrefAlterno: en ? '/en/metodologia' : '/metodologia',
    labelAlterno: en ? 'See editorial criteria in Methodology →' : 'Ver criterios editoriales en Metodología →',
  };
}

export function resolverEnlacesActividad(
  item: ActividadEnlaceInput,
  idsPublicos?: CatalogoIdsPublicos | null,
  locale: 'es' | 'en' = 'es',
): EnlaceActividadResuelto[] {
  const en = locale === 'en';
  const p = en ? '/en' : '';
  const tieneRef = Boolean(item.anuncioId || item.iniciativaId || item.casoId);
  if (!tieneRef) return [];

  // Si la propia entrada documenta el retiro de la ficha, nunca mostrar enlace al registro retirado.
  if (esRegistroRetiradoEnBitacora(item)) {
    return [withdrawnResult(locale)];
  }

  const out: EnlaceActividadResuelto[] = [];
  let huboRetirado = false;

  if (item.anuncioId) {
    if (item.anuncioId === anuncioReclasificado) {
      out.push({
        kind: 'link',
        href: `${p}/legislacion/${iniciativaDiciembre.id}`,
        label: en
          ? 'View reclassified legislative record →'
          : 'Ver expediente reclasificado en Legislación →',
      });
    } else if (idsPublicos && !idsPublicos.anuncios.has(item.anuncioId)) {
      huboRetirado = true;
    } else {
      out.push({
        kind: 'link',
        href: `${p}/anuncio/${item.anuncioId}`,
        label: en
          ? `View announcement${item.anuncioTitulo ? `: ${item.anuncioTitulo}` : ''} →`
          : `Ver anuncio${item.anuncioTitulo ? `: ${item.anuncioTitulo}` : ''} →`,
      });
    }
  }

  if (item.iniciativaId) {
    if (idsPublicos && !idsPublicos.iniciativas.has(item.iniciativaId)) {
      huboRetirado = true;
    } else {
      out.push({
        kind: 'link',
        href: `${p}/legislacion/${item.iniciativaId}`,
        label: en
          ? `View bill${item.iniciativaTitulo ? `: ${item.iniciativaTitulo}` : ''} →`
          : `Ver iniciativa${item.iniciativaTitulo ? `: ${item.iniciativaTitulo}` : ''} →`,
      });
    }
  }

  if (item.casoId) {
    if (aliasCaso241.includes(item.casoId)) {
      out.push({
        kind: 'link',
        href: `${p}/casos-ia/${caso241}`,
        label: en
          ? `View consolidated case${item.casoNombre ? `: ${item.casoNombre}` : ''} →`
          : `Ver caso consolidado${item.casoNombre ? `: ${item.casoNombre}` : ''} →`,
      });
    } else if (idsPublicos && !idsPublicos.casos.has(item.casoId)) {
      huboRetirado = true;
    } else {
      out.push({
        kind: 'link',
        href: `${p}/casos-ia/${item.casoId}`,
        label: en
          ? `View case${item.casoNombre ? `: ${item.casoNombre}` : ''} →`
          : `Ver caso${item.casoNombre ? `: ${item.casoNombre}` : ''} →`,
      });
    }
  }

  if (huboRetirado && out.length === 0) {
    return [withdrawnResult(locale)];
  }
  return out;
}
