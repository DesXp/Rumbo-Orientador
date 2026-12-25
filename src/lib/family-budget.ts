import type { CareerCsvRow } from "./schemas";

export const STUDY_MONTHS_PER_YEAR = 10;
export const LIVING_MONTHS_PER_YEAR = 12;
export const LOCAL_MONTHLY_EXPENSES_MIN = 250;
export const LOCAL_MONTHLY_EXPENSES_MAX = 380;
export const LOCAL_MONTHLY_EXPENSES_REF = 315;
export const RELOCATION_MONTHLY_REF = 1260;

export const PERU_REGIONAL_PUBLIC_UNI_CITIES = new Set([
  "lima",
  "arequipa",
  "trujillo",
  "cusco",
  "piura",
  "chiclayo",
  "huancayo",
  "iquitos",
  "puno",
  "tacna",
  "cajamarca",
  "ayacucho",
  "chimbote",
  "huanuco",
  "ica",
  "juliaca",
  "pucallpa",
  "tarapoto",
  "tumbes",
]);

function normalizeCity(ciudad: string): string {
  return ciudad
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function cityHasPublicRegionalUniversity(ciudad: string): boolean {
  const norm = normalizeCity(ciudad);
  if (!norm || norm === "por definir") return false;
  for (const known of PERU_REGIONAL_PUBLIC_UNI_CITIES) {
    if (norm.includes(known)) return true;
  }
  return false;
}

export interface FamilyBudgetOptions {
  monthlyBudget: number;
  usePublicOrBeca: boolean;
  hasBeca18: boolean;
  requiresRelocation: boolean;
}

export interface CareerFamilyBudgetBreakdown {
  hasPublic: boolean;
  monthlyTuition: number;
  tuitionLabel: string;
  isMidpointAssumption: boolean;
  tuitionFormulaNote: string;
  monthlyLiving: number;
  livingLabel: string;
  livingMonthsPerYear: number;
  totalMonthly: number;
  totalCareerTuition: number;
  totalCareerLiving: number;
  totalCareerEstimate: number;
  fitsBudget: boolean;
}

export function getDefaultFamilyBudgetOptions(
  _ciudad: string,
  presupuestoMensual: number,
  presupuestoConfirmado?: boolean
): FamilyBudgetOptions {
  return {
    monthlyBudget: presupuestoMensual,
    usePublicOrBeca: presupuestoMensual <= 400 || presupuestoConfirmado === false,
    hasBeca18: false,
    requiresRelocation: false,
  };
}

export function calculateCareerFamilyBudget(
  career: Pick<
    CareerCsvRow,
    "pension_mensual_min_soles_ref" | "pension_mensual_max_soles_ref" | "duracion_anios"
  >,
  options: FamilyBudgetOptions
): CareerFamilyBudgetBreakdown {
  const hasPublic = career.pension_mensual_min_soles_ref === 0;

  let monthlyTuition: number;
  let tuitionLabel: string;
  let isMidpointAssumption = false;
  let tuitionFormulaNote = "";
  if (options.hasBeca18) {
    monthlyTuition = 0;
    tuitionLabel = "Beca 18 (pensión cubierta ref.)";
  } else if (options.usePublicOrBeca && hasPublic) {
    monthlyTuition = 0;
    tuitionLabel = "Pública (S/ 0 pensión)";
  } else if (hasPublic) {
    monthlyTuition = Math.round(career.pension_mensual_max_soles_ref * 0.5);
    tuitionLabel = "Privada est. (50% del tope)";
    isMidpointAssumption = true;
    tuitionFormulaNote = `Supuesto intermedio: 50% del tope privado del catálogo (hasta S/ ${career.pension_mensual_max_soles_ref.toLocaleString("es-PE")}/mes). Verifica la escala real en cada institución.`;
  } else {
    monthlyTuition = career.pension_mensual_min_soles_ref;
    tuitionLabel = "Privada mínima ref.";
  }

  let monthlyLiving: number;
  let livingLabel: string;
  let livingMonthsPerYear: number;
  if (options.hasBeca18) {
    monthlyLiving = 0;
    livingLabel = "Manutención cubierta por Beca 18 (ref.)";
    livingMonthsPerYear = 0;
  } else if (options.requiresRelocation) {
    monthlyLiving = RELOCATION_MONTHLY_REF;
    livingLabel = "Mudanza / manutención (12 meses/año)";
    livingMonthsPerYear = LIVING_MONTHS_PER_YEAR;
  } else {
    monthlyLiving = LOCAL_MONTHLY_EXPENSES_REF;
    livingLabel = `Pasajes y materiales locales (S/ ${LOCAL_MONTHLY_EXPENSES_MIN}–${LOCAL_MONTHLY_EXPENSES_MAX}/mes)`;
    livingMonthsPerYear = STUDY_MONTHS_PER_YEAR;
  }

  const totalMonthly = monthlyTuition + monthlyLiving;
  const totalCareerTuition = monthlyTuition * STUDY_MONTHS_PER_YEAR * career.duracion_anios;
  const totalCareerLiving = monthlyLiving * livingMonthsPerYear * career.duracion_anios;
  const totalCareerEstimate = totalCareerTuition + totalCareerLiving;
  const fitsBudget = options.hasBeca18 || totalMonthly <= options.monthlyBudget;

  return {
    hasPublic,
    monthlyTuition,
    tuitionLabel,
    isMidpointAssumption,
    tuitionFormulaNote,
    monthlyLiving,
    livingLabel,
    livingMonthsPerYear,
    totalMonthly,
    totalCareerTuition,
    totalCareerLiving,
    totalCareerEstimate,
    fitsBudget,
  };
}
