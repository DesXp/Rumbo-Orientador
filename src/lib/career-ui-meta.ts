import type { CareerId } from "./schemas";

/**
 * Estimación referencial del equipo sobre ingresos iniciales en Perú.
 * Capa separada del CSV oficial; el usuario debe contrastar en Mi Carrera (MTPE).
 */
export const SALARY_REF_METADATA = {
  tipo: "estimacion_referencial_equipo",
  contrasteOficial: "Mi Carrera (MTPE)",
  urlContraste: "https://micarrera.trabajo.gob.pe/",
  fechaRevision: "2026-12-25",
  notaCorta:
    "Rango referencial, no garantizado (varía por ciudad y experiencia). Contrasta en Mi Carrera (MTPE).",
} as const;

const SALARY_REF_PERU: Record<CareerId, { min: number; max: number }> = {
  C01: { min: 2800, max: 5200 },
  C02: { min: 3200, max: 6000 },
  C03: { min: 3000, max: 5500 },
  C04: { min: 3000, max: 5600 },
  C05: { min: 2600, max: 4800 },
  C06: { min: 2600, max: 4800 },
  C07: { min: 2700, max: 5000 },
  C08: { min: 2600, max: 4700 },
  C09: { min: 2200, max: 4000 },
  C10: { min: 3400, max: 6200 },
  C11: { min: 4200, max: 7500 },
  C12: { min: 2100, max: 3600 },
  C13: { min: 1800, max: 3400 },
  C14: { min: 2200, max: 4200 },
  C15: { min: 1900, max: 3500 },
  C16: { min: 2100, max: 4000 },
  C17: { min: 2100, max: 3900 },
  C18: { min: 2700, max: 5200 },
  C19: { min: 2100, max: 4100 },
  C20: { min: 2300, max: 4300 },
  C21: { min: 2200, max: 4200 },
  C22: { min: 1900, max: 3600 },
  C23: { min: 1700, max: 3200 },
  C24: { min: 1700, max: 3200 },
  C25: { min: 2200, max: 4200 },
  C26: { min: 1900, max: 3700 },
  C27: { min: 2400, max: 4500 },
  C28: { min: 2300, max: 4200 },
  C29: { min: 2200, max: 4000 },
  C30: { min: 1800, max: 3400 },
  C31: { min: 2200, max: 4100 },
  C32: { min: 2100, max: 3900 },
  C33: { min: 2300, max: 4400 },
  C34: { min: 1700, max: 3100 },
  C35: { min: 1700, max: 3000 },
  C36: { min: 1800, max: 3200 },
  C37: { min: 1800, max: 3500 },
  C38: { min: 1800, max: 3300 },
  C39: { min: 1900, max: 3600 },
  C40: { min: 1700, max: 3200 },
};

export function getCareerSalaryRange(id: CareerId): {
  min: number;
  max: number;
  label: string;
} {
  const ref = SALARY_REF_PERU[id] ?? { min: 1800, max: 3500 };
  return {
    ...ref,
    label: `S/ ${ref.min.toLocaleString("es-PE")} – S/ ${ref.max.toLocaleString("es-PE")}/mes`,
  };
}

export interface CostDisplayInfo {
  hasPublic: boolean;
  publicBadge: string;
  privateDetail: string;
  chipText: string;
  tableText: string;
}

/**
 * Formateador sin ambigüedad que resuelve el problema de mostrar
 * "Pública S/ 0 disponible" idéntico en las 3 rutas.
 */
export function getCareerCostInfo(min: number, max: number): CostDisplayInfo {
  const hasPublic = min === 0;
  const maxStr = max.toLocaleString("es-PE");
  const minStr = min.toLocaleString("es-PE");

  if (hasPublic) {
    return {
      hasPublic: true,
      publicBadge: "Opción pública gratuita disponible",
      privateDetail: `En privada: hasta S/ ${maxStr}/mes`,
      chipText: `Pública sin pensión · Privada hasta S/ ${maxStr}/mes`,
      tableText: `Pública sin pensión · Privada hasta S/ ${maxStr}/mes`,
    };
  }

  return {
    hasPublic: false,
    publicBadge: "Sin opción pública",
    privateDetail: `Pensión: S/ ${minStr} – S/ ${maxStr}/mes`,
    chipText: `Solo privada · S/ ${minStr} – S/ ${maxStr}/mes`,
    tableText: `Sin opción pública · S/ ${minStr} – S/ ${maxStr}/mes`,
  };
}

export type PlanKey = "A" | "B" | "C";

export interface PlanVisualTheme {
  key: PlanKey;
  shortTitle: string;
  subtitle: string;
  solidBg: string;
  softBg: string;
  textColor: string;
  borderColor: string;
  iconBg: string;
}

/**
 * Color fijo y consistente para Plan A, B y C en toda la aplicación.
 * Plan A -> Obsidian (#0E1117), Plan B -> Andean Forest (#157A4B), Plan C -> Terracotta Coral (#D94B1E)
 */
export function cleanUiCopy(text: string): string {
  return text
    .replace(/\s*\(C(?:0[1-9]|[1-3][0-9]|40)\)/g, "")
    .replace(/\bC(?:0[1-9]|[1-3][0-9]|40)\s*\(/g, "(")
    .replace(/\bC(?:0[1-9]|[1-3][0-9]|40)\b/g, "")
    .replace(/\bZero-PII\b/gi, "sin datos personales")
    .replace(/\bCircuit-Breaker\b/gi, "protocolo de apoyo")
    .replace(/\bHMAC-SHA256\b/gi, "cifrado seguro")
    .replace(/la Ficha Modo Familia de abajo/gi, "la pestaña Modo Familia")
    .replace(/del CSV oficial/gi, "del catálogo oficial")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .trim();
}

export function getPlanTheme(rol: string): PlanVisualTheme {
  if (rol.includes("Plan B")) {
    return {
      key: "B",
      shortTitle: "Plan B",
      subtitle: "Alternativa ágil",
      solidBg: "bg-[#157A4B]",
      softBg: "bg-[#EAF7F0]",
      textColor: "text-[#0F5936]",
      borderColor: "border-[#157A4B]/25",
      iconBg: "bg-[#EAF7F0] text-[#0F5936]",
    };
  }
  if (rol.includes("Plan C")) {
    return {
      key: "C",
      shortTitle: "Plan C",
      subtitle: "Para ampliar tu mirada",
      solidBg: "bg-[#D94B1E]",
      softBg: "bg-[#FFF1EB]",
      textColor: "text-[#B83B12]",
      borderColor: "border-[#D94B1E]/25",
      iconBg: "bg-[#FFF1EB] text-[#B83B12]",
    };
  }
  return {
    key: "A",
    shortTitle: "Plan A",
    subtitle: "Mayor afinidad",
    solidBg: "bg-[#0E1117]",
    softBg: "bg-[#EFEAE0]",
    textColor: "text-[#0E1117]",
    borderColor: "border-[#0E1117]/20",
    iconBg: "bg-[#EFEAE0] text-[#0E1117]",
  };
}
