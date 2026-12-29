import type { RiasecKey } from "./schemas";
import { SCCT_APPLIED_STRENGTHS, SETPOINT_INTERESTS } from "./sjt-content";
import { stripAccents } from "./security";

export interface PulseCatalogCareer {
  id: string;
  area: string;
  tipo: "Carrera universitaria" | "Programa técnico";
  duracionAnios: number;
  pensionMin: number;
  riasec?: Partial<Record<RiasecKey, number>>;
}

export interface LiveProfilePulseInput {
  sjt1Best: "R" | "C" | "S" | null;
  sjt1Worst: "R" | "C" | "S" | null;
  sjt2Best: "I" | "A" | "E" | null;
  sjt2Worst: "I" | "A" | "E" | null;
  interesesSeleccionados: string[];
  fortalezasSeleccionadas: string[];
  presupuestoMensual: number | null;
  ciudad?: string;
}

export interface LiveProfilePulseResult {
  hasSignals: boolean;
  signalCount: number;
  headline: string;
  subline: string;
  topAreas: string[];
  matchingCareersCount: number;
  publicMatchingCount: number;
  technicalMatchingCount: number;
}

const PAIR_HEADLINES: Record<string, string> = {
  "I+R": "Perfil práctico y curioso: entiendes cómo funciona y lo armas",
  "A+R": "Perfil creador práctico: llevas ideas visuales a algo real",
  "E+R": "Perfil de acción y proyectos: construyes y haces que pase",
  "R+S": "Perfil práctico con trato humano: resuelves problemas ayudando",
  "C+R": "Perfil preciso y técnico: ordenas detalles y haces que funcione",
  "A+I": "Perfil creativo con lógica: combinas análisis y diseño",
  "I+S": "Perfil de ciencia y personas: investigar para cuidar o mejorar vidas",
  "E+I": "Perfil estratégico: usas datos e ideas para mover proyectos",
  "C+I": "Perfil analítico y metódico: ves patrones donde otros ven ruido",
  "A+S": "Perfil comunicador y humano: creas mensajes que conectan",
  "A+E": "Perfil creativo con iniciativa: diseñas y lanzas propuestas propias",
  "A+C": "Perfil creativo estructurado: ideas originales con buena ejecución",
  "E+S": "Perfil conector y líder: movilizas personas y proyectos",
  "C+S": "Perfil de apoyo organizado: acompañas con orden y constancia",
  "C+E": "Perfil organizador de proyectos: cuentas claras y visión práctica",
};

const SINGLE_HEADLINES: Record<RiasecKey, string> = {
  R: "Te mueven los retos prácticos, equipos y resultados tangibles",
  I: "Te atrae investigar, analizar datos y entender cómo funcionan las cosas",
  A: "Te da energía diseñar, crear historias o proponer ideas propias",
  S: "Te motiva trabajar cerca de personas, enseñar, escuchar o cuidar",
  E: "Te activa coordinar equipos, proponer ideas y sacar proyectos adelante",
  C: "Te sale bien poner orden, llevar cuentas claras y cuidar cada detalle",
};

const POLE_TO_AREAS: Record<RiasecKey, string[]> = {
  R: ["Ingeniería", "Industria", "Tecnología"],
  I: ["Tecnología", "Ingeniería", "Salud"],
  A: ["Arte y diseño", "Sociales y comunicación"],
  S: ["Salud", "Sociales y comunicación", "Servicios"],
  E: ["Negocios", "Sociales y comunicación", "Servicios"],
  C: ["Negocios", "Tecnología", "Industria"],
};

const RIASEC_KEYS: readonly RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

function pairKey(a: RiasecKey, b: RiasecKey): string {
  return [a, b].sort().join("+");
}

/**
 * Calcula en tiempo real un pulso honesto del perfil en construcción.
 * Nunca inventa señales antes de que el estudiante elija algo, y usa
 * únicamente conteos reales del catálogo oficial de 40 carreras en Perú.
 */
export function computeLiveProfilePulse(
  input: LiveProfilePulseInput,
  catalog: readonly PulseCatalogCareer[]
): LiveProfilePulseResult {
  const vec: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const areaWeights = new Map<string, number>();

  let signalCount = 0;

  const boostArea = (area: string, weight: number) => {
    areaWeights.set(area, (areaWeights.get(area) ?? 0) + weight);
  };

  if (input.sjt1Best) {
    signalCount += 1;
    vec[input.sjt1Best] += 2.2;
    POLE_TO_AREAS[input.sjt1Best].forEach((a, i) => boostArea(a, i === 0 ? 1.4 : 0.8));
  }
  if (input.sjt1Worst) {
    vec[input.sjt1Worst] -= 0.5;
  }

  if (input.sjt2Best) {
    signalCount += 1;
    vec[input.sjt2Best] += 2.2;
    POLE_TO_AREAS[input.sjt2Best].forEach((a, i) => boostArea(a, i === 0 ? 1.4 : 0.8));
  }
  if (input.sjt2Worst) {
    vec[input.sjt2Worst] -= 0.5;
  }

  const normInterests = input.interesesSeleccionados.map((i) => stripAccents(i));
  for (const sp of SETPOINT_INTERESTS) {
    const labelNorm = stripAccents(sp.etiqueta);
    if (normInterests.some((x) => x === labelNorm || x.includes(labelNorm))) {
      signalCount += 1;
      for (const [k, v] of Object.entries(sp.riasecBoost)) {
        vec[k as RiasecKey] += (v ?? 0) * 1.15;
      }
      sp.areasCsv.forEach((a, idx) => boostArea(a, idx === 0 ? 2.4 : 1.2));
    }
  }

  const normStrengths = input.fortalezasSeleccionadas.map((s) => stripAccents(s));
  for (const st of SCCT_APPLIED_STRENGTHS) {
    const labelNorm = stripAccents(st.etiqueta);
    if (normStrengths.some((x) => x === labelNorm || x.includes(labelNorm))) {
      signalCount += 1;
      for (const [k, v] of Object.entries(st.riasecBoost)) {
        vec[k as RiasecKey] += (v ?? 0) * 0.9;
      }
    }
  }

  if (signalCount === 0) {
    return {
      hasSignals: false,
      signalCount: 0,
      headline: "Tu perfil se irá armando en vivo con cada elección",
      subline: "5 pasos rápidos (~2 min) · Sin registro · 40 carreras reales en Perú",
      topAreas: [],
      matchingCareersCount: catalog.length,
      publicMatchingCount: catalog.filter((c) => c.pensionMin === 0).length,
      technicalMatchingCount: catalog.filter((c) => c.tipo === "Programa técnico").length,
    };
  }

  const rankedPoles = [...RIASEC_KEYS]
    .filter((k) => vec[k] > 0.25)
    .sort((a, b) => vec[b] - vec[a]);

  // Refuerzo suave de áreas desde polos dominantes si faltan
  rankedPoles.slice(0, 2).forEach((pole, idx) => {
    POLE_TO_AREAS[pole].forEach((area, aIdx) => {
      boostArea(area, (idx === 0 ? 0.9 : 0.5) * (aIdx === 0 ? 1 : 0.55));
    });
  });

  const topAreas = Array.from(areaWeights.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([area]) => area);

  const primary = rankedPoles[0];
  const secondary = rankedPoles[1];

  const headline =
    primary && secondary && vec[secondary] >= vec[primary] * 0.45
      ? PAIR_HEADLINES[pairKey(primary, secondary)] ?? SINGLE_HEADLINES[primary]
      : primary
        ? SINGLE_HEADLINES[primary]
        : "Tu perfil está tomando forma";

  const matchingCareers = catalog.filter((c) => {
    if (topAreas.includes(c.area)) return true;
    if (primary && c.riasec && (c.riasec[primary] ?? 0) >= 4) return true;
    return false;
  });

  const pool = matchingCareers.length > 0 ? matchingCareers : catalog;
  const publicMatchingCount = pool.filter((c) => c.pensionMin === 0).length;
  const technicalMatchingCount = pool.filter((c) => c.tipo === "Programa técnico").length;

  const budgetNote =
    input.presupuestoMensual === 0
      ? `${publicMatchingCount} con pública sin pensión`
      : input.presupuestoMensual !== null
        ? `${pool.filter((c) => c.pensionMin <= input.presupuestoMensual!).length} dentro de tu presupuesto`
        : `${publicMatchingCount} con pública sin pensión · ${technicalMatchingCount} técnicas de 3 años`;

  const subline = `${pool.length} carreras en Perú conectan con esto (${budgetNote}).`;

  return {
    hasSignals: true,
    signalCount,
    headline,
    subline,
    topAreas,
    matchingCareersCount: pool.length,
    publicMatchingCount,
    technicalMatchingCount,
  };
}
