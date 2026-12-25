export interface CompactCareerBulletRef {
  id: string;
  nombre: string;
}

export interface ParsedCompactCareerBullet<T extends CompactCareerBulletRef> {
  career: T;
  explanation: string;
}

/**
 * Parsea una viñeta de respuesta del chat en formato compacto solo cuando:
 * - Empieza directamente con el nombre de una carrera del catálogo (con `**` opcionales), y
 * - No menciona dos o más carreras distintas en la misma línea.
 *
 * Conserva todo el texto explicativo tras `:`, `—`, `–` o `-`, quitando únicamente
 * metadatos entre paréntesis que repiten `años` o `S/` justo después del nombre.
 */
export function parseCompactCareerBullet<T extends CompactCareerBulletRef>(
  content: string,
  careerRegex: RegExp,
  careerLookup: Map<string, T>
): ParsedCompactCareerBullet<T> | null {
  const trimmed = content.trim();
  if (!trimmed) return null;

  const flags = careerRegex.flags.includes("g")
    ? careerRegex.flags
    : `${careerRegex.flags}g`;
  const globalRegex = new RegExp(careerRegex.source, flags);
  const matches = Array.from(trimmed.matchAll(globalRegex));
  if (matches.length === 0) return null;

  const matchedCareerIds = new Set<string>();
  for (const m of matches) {
    const found = careerLookup.get(m[0].toLowerCase());
    if (found) matchedCareerIds.add(found.id);
  }
  if (matchedCareerIds.size !== 1) return null;

  const firstMatch = matches[0];
  const startIdx = firstMatch.index ?? -1;
  if (startIdx < 0) return null;

  const leading = trimmed.slice(0, startIdx);
  // Solo permitir formato compacto si la línea inicia con el nombre (y `**` o `*` opcionales)
  if (!/^\*{0,2}$/.test(leading)) return null;

  const career = careerLookup.get(firstMatch[0].toLowerCase());
  if (!career) return null;

  let rest = trimmed.slice(startIdx + firstMatch[0].length);
  // Quitar cierre opcional de negrita/cursiva tras el nombre de la carrera
  rest = rest.replace(/^\*{1,2}/, "");
  // Quitar paréntesis inmediato de metadatos repetidos solo si contiene "años" o "S/"
  rest = rest.replace(/^\s*\((?=[^)]*(?:\ba[ñn]os?\b|S\/))[^)]*\)/i, "");
  // Quitar separadores iniciales (: — – -) y espacios
  rest = rest.replace(/^[\s:–—-]+/, "");
  // Quitar asteriscos sueltos de cierre si quedaron al inicio/final
  rest = rest.replace(/^\*+\s*/, "").replace(/\s*\*+$/, "").trim();

  return { career, explanation: rest };
}
