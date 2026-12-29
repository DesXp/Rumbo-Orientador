import enrichmentData from "../../data/processed/carreras-enriquecimiento.json";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { CareerCsvRow, CareerId, RiasecKey } from "@/lib/schemas";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";

export const RMV_PERU_SOLES = 1130;

export interface CompareSeriesStyle {
  index: number;
  label: string;
  hex: string;
  softBg: string;
  borderHex: string;
  headerBg: string;
  badgeBg: string;
}

/**
 * Paleta consistente de 3 series para vincular Comparativa, Barras y Tarjetas
 * (0 púrpura/violeta; colores oficiales del sistema de diseño).
 */
export const COMPARE_SERIES_STYLES: readonly CompareSeriesStyle[] = [
  {
    index: 0,
    label: "Opción 1",
    hex: "#0E1117",
    softBg: "bg-[#EFEAE0]",
    borderHex: "#0E1117",
    headerBg: "bg-[#0E1117]",
    badgeBg: "bg-[#0E1117] text-[#FDFBF7]",
  },
  {
    index: 1,
    label: "Opción 2",
    hex: "#157A4B",
    softBg: "bg-[#EAF7F0]",
    borderHex: "#157A4B",
    headerBg: "bg-[#0F5936]",
    badgeBg: "bg-[#157A4B] text-white",
  },
  {
    index: 2,
    label: "Opción 3",
    hex: "#D94B1E",
    softBg: "bg-[#FFF1EB]",
    borderHex: "#D94B1E",
    headerBg: "bg-[#8F2A09]",
    badgeBg: "bg-[#D94B1E] text-white",
  },
] as const;

export interface CareerScorecard {
  /** Escala 1–5 derivada de datos oficiales del catálogo y capa referencial de mercado/ingresos */
  salidaRapida: number;
  costoAccesible: number;
  ingresoInicial: number;
  independencia: number;
  exterior: number;
  demanda2030: number;
  /** Etiquetas legibles para padres y alumnos no tecnológicos */
  demandaNivelCorto: string;
  demandaTono: "alta" | "solida" | "competitiva";
  aiNivelCorto: string;
  aiScore: number;
}

export function getCareerScorecard(item: CatalogExplorerItem): CareerScorecard {
  const c = item.career;
  const market = getCareerMarketContext(c);
  const salary = getCareerSalaryRange(c.id);
  const avgSalary = (salary.min + salary.max) / 2;

  // 1. Salida rápida (duración oficial CSV)
  const salidaRapida =
    c.duracion_anios <= 3
      ? 5
      : c.duracion_anios === 4
        ? 4
        : c.duracion_anios === 5
          ? 3
          : c.duracion_anios === 6
            ? 2
            : 1;

  // 2. Costo accesible (pensión oficial CSV)
  const hasPublic = c.pension_mensual_min_soles_ref === 0;
  const maxP = c.pension_mensual_max_soles_ref;
  const costoAccesible = hasPublic
    ? maxP <= 1200
      ? 5
      : maxP <= 2200
        ? 4
        : 3
    : maxP <= 1400
      ? 3
      : 2;

  // 3. Ingreso inicial referencial relativo al catálogo (S/ 2,350 a S/ 5,850)
  const ingresoInicial =
    avgSalary >= 4500
      ? 5
      : avgSalary >= 3600
        ? 4
        : avgSalary >= 2900
          ? 3
          : avgSalary >= 2400
            ? 2
            : 1;

  // 4. Independencia laboral
  const independencia =
    market.nivelIndependencia.nivel === "Alta"
      ? 5
      : market.nivelIndependencia.nivel === "Media-Alta"
        ? 4
        : 3;

  // 5. Proyección exterior / remoto
  const exterior = market.proyeccionExterior.nivel.startsWith("Alta")
    ? 5
    : market.proyeccionExterior.nivel.startsWith("Media-Alta")
      ? 4
      : 3;

  // 6. Demanda 2030 (priorizar señales de alta oferta/saturación antes de 'alta')
  const shortSig = market.senialCorta2030.toLowerCase();
  let demanda2030 = 4;
  let demandaTono: "alta" | "solida" | "competitiva" = "solida";
  if (
    shortSig.includes("oferta") ||
    shortSig.includes("competitiva") ||
    shortSig.includes("portafolio") ||
    shortSig.includes("especializ")
  ) {
    demanda2030 = 3;
    demandaTono = "competitiva";
  } else if (
    shortSig.includes("estructural") ||
    shortSig.includes("alta") ||
    shortSig.includes("crece")
  ) {
    demanda2030 = 5;
    demandaTono = "alta";
  }

  // 7. Impacto IA (lectura clara en lenguaje cotidiano)
  const aiMap: Record<
    CatalogExplorerItem["nivelTransformacion"],
    { label: string; score: number }
  > = {
    "baja-media": { label: "Ventaja presencial alta", score: 5 },
    media: { label: "Cambio moderado con IA", score: 4 },
    "media-alta": { label: "IA como herramienta diaria", score: 3 },
    alta: { label: "Alta transformación IA", score: 2 },
  };
  const ai = aiMap[item.nivelTransformacion];

  return {
    salidaRapida,
    costoAccesible,
    ingresoInicial,
    independencia,
    exterior,
    demanda2030,
    demandaNivelCorto: market.senialCorta2030,
    demandaTono,
    aiNivelCorto: ai.label,
    aiScore: ai.score,
  };
}

const ENRICHMENT_BY_ID = enrichmentData.carreras as Partial<
  Record<CareerId, { riasec: Record<RiasecKey, number> }>
>;

/**
 * Perfil de 6 competencias cotidianas (escala 1–5) derivado directamente de los
 * mismos vectores RIASEC de `carreras-enriquecimiento.json` que usa el motor.
 */
export function getCareerCompetencyProfile(
  career: CareerCsvRow
): Record<RiasecKey, number> {
  const vec = ENRICHMENT_BY_ID[career.id]?.riasec;
  if (!vec) {
    return { R: 3, I: 3, A: 3, S: 3, E: 3, C: 3 };
  }
  const scale = (v: number) => Math.max(1, Math.min(5, Math.round(v * 5)));
  return {
    R: scale(vec.R),
    I: scale(vec.I),
    A: scale(vec.A),
    S: scale(vec.S),
    E: scale(vec.E),
    C: scale(vec.C),
  };
}

export interface CompareRadarRow {
  eje: string;
  ayuda: string;
  [seriesKey: string]: string | number;
}

export function buildRealityRadarData(
  items: CatalogExplorerItem[]
): CompareRadarRow[] {
  const scorecards = items.map((item) => getCareerScorecard(item));
  const axes: Array<{
    eje: string;
    ayuda: string;
    pick: (s: CareerScorecard) => number;
  }> = [
    { eje: "Salida rápida", ayuda: "Menos años para empezar a trabajar", pick: (s) => s.salidaRapida },
    { eje: "Costo accesible", ayuda: "Opción pública sin pensión o pensión manejable", pick: (s) => s.costoAccesible },
    { eje: "Ingreso inicial", ayuda: "Estimación orientativa inicial (contrastar en MTPE)", pick: (s) => s.ingresoInicial },
    { eje: "Demanda 2030", ayuda: "Fuerza de demanda con fuentes Perú/WEF", pick: (s) => s.demanda2030 },
    { eje: "Independencia", ayuda: "Opción de trabajar por cuenta propia", pick: (s) => s.independencia },
    { eje: "Exterior / remoto", ayuda: "Salida internacional o trabajo remoto", pick: (s) => s.exterior },
  ];

  return axes.map((axis) => {
    const row: CompareRadarRow = { eje: axis.eje, ayuda: axis.ayuda };
    scorecards.forEach((sc, idx) => {
      row[`c${idx}`] = axis.pick(sc);
    });
    return row;
  });
}

export function buildCompetencyRadarData(
  items: CatalogExplorerItem[]
): CompareRadarRow[] {
  const profiles = items.map((item) => getCareerCompetencyProfile(item.career));
  const axes: Array<{ key: RiasecKey; eje: string; ayuda: string }> = [
    { key: "R", eje: "Práctico", ayuda: "Trabajo manual, técnico o en campo" },
    { key: "I", eje: "Analítico", ayuda: "Investigar, calcular o analizar datos" },
    { key: "A", eje: "Creativo", ayuda: "Crear, comunicar o diseñar soluciones" },
    { key: "S", eje: "Social", ayuda: "Enseñar, cuidar o acompañar personas" },
    { key: "E", eje: "Gestión", ayuda: "Liderar proyectos, negociar o emprender" },
    { key: "C", eje: "Orden", ayuda: "Normas, procesos, detalle y precisión" },
  ];

  return axes.map((axis) => {
    const row: CompareRadarRow = { eje: axis.eje, ayuda: axis.ayuda };
    profiles.forEach((profile, idx) => {
      row[`c${idx}`] = profile[axis.key];
    });
    return row;
  });
}

export function computeMoneyChartScale(
  entries: ReadonlyArray<{ careerId: CareerId; pensionMaxSoles: number }>
): { maxMoneyScale: number; rmvPct: number } {
  let top = 4000;
  for (const entry of entries) {
    const sal = getCareerSalaryRange(entry.careerId);
    top = Math.max(top, sal.max, entry.pensionMaxSoles);
  }
  const maxMoneyScale = Math.ceil(top / 1000) * 1000;
  const rmvPct = Math.min(100, Math.round((RMV_PERU_SOLES / maxMoneyScale) * 100));
  return { maxMoneyScale, rmvPct };
}

