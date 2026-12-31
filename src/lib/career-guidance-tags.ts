import type { CareerCsvRow } from "@/lib/schemas";

export type ActivityDomainId =
  | "personas"
  | "codigo"
  | "equipos"
  | "diseno"
  | "gestion";

export interface ActivityDomainMeta {
  id: ActivityDomainId;
  label: string;
  shortLabel: string;
  hex: string;
  description: string;
}

export const ACTIVITY_DOMAINS: readonly ActivityDomainMeta[] = [
  {
    id: "personas",
    label: "Personas y cuidado",
    shortLabel: "Personas",
    hex: "#0F766E",
    description: "Atención directa, escucha, salud, enseñanza o servicio a la comunidad.",
  },
  {
    id: "codigo",
    label: "Código y datos",
    shortLabel: "Código / datos",
    hex: "#1B4B9B",
    description: "Software, redes, análisis de datos, ciberseguridad o investigación lógica.",
  },
  {
    id: "equipos",
    label: "Equipos y campo",
    shortLabel: "Equipos / campo",
    hex: "#D94B1E",
    description: "Obra, maquinaria, electrónica, energía, talleres o trabajo de campo.",
  },
  {
    id: "diseno",
    label: "Diseño e ideas",
    shortLabel: "Diseño / ideas",
    hex: "#BE123C",
    description: "Creación visual, arquitectura, comunicación, contenido o gastronomía.",
  },
  {
    id: "gestion",
    label: "Gestión y números",
    shortLabel: "Gestión / números",
    hex: "#B45309",
    description: "Organización de procesos, empresas, presupuestos, comercio y estrategia.",
  },
] as const;

const DOMAIN_BY_ID = new Map<ActivityDomainId, ActivityDomainMeta>(
  ACTIVITY_DOMAINS.map((d) => [d.id, d])
);

/**
 * Clasificación orientativa basada en los campos reales del CSV oficial
 * (`area` + `intereses_afines` + `nombre`). Nunca prescriptiva.
 */
export function getCareerActivityDomain(career: CareerCsvRow): ActivityDomainMeta {
  const id = career.id;
  if (id === "C01" || id === "C02" || id === "C03" || id === "C04" || id === "C27" || id === "C28" || id === "C29") {
    return DOMAIN_BY_ID.get("codigo")!;
  }
  if (id === "C30" || id === "C25" || id === "C26" || id === "C22" || id === "C35" || id === "C39") {
    return DOMAIN_BY_ID.get("diseno")!;
  }
  if (id === "C05" || id === "C07" || id === "C08" || id === "C09" || id === "C10" || id === "C31" || id === "C32" || id === "C33") {
    return DOMAIN_BY_ID.get("equipos")!;
  }
  if (id === "C11" || id === "C12" || id === "C13" || id === "C14" || id === "C15" || id === "C21" || id === "C23" || id === "C24" || id === "C34" || id === "C40") {
    return DOMAIN_BY_ID.get("personas")!;
  }
  return DOMAIN_BY_ID.get("gestion")!;
}

/**
 * Barreras prácticas y costos adicionales reales extraídos de `career.requisitos`.
 */
export function getCareerEntryNotes(career: CareerCsvRow): string[] {
  const req = career.requisitos.toLowerCase();
  const notes: string[] = [];

  if (req.includes("muy competitivo")) {
    notes.push("Admisión altamente competitiva en vacantes.");
  }
  if (req.includes("instrumental")) {
    notes.push("Considera gasto adicional en instrumental clínico.");
  }
  if (req.includes("insumos") || req.includes("uniforme")) {
    notes.push("Considera gasto adicional en insumos y uniforme.");
  }
  if (req.includes("examen médico")) {
    notes.push("Pide examen médico para prácticas preprofesionales.");
  }
  if (req.includes("aptitud")) {
    notes.push("Algunas instituciones piden prueba de aptitud.");
  }

  return notes;
}

export function getCareerPathwayNote(career: CareerCsvRow): string {
  if (career.tipo === "Programa técnico") {
    return "Entrada laboral en 3 años · opción de convalidar hacia universidad si el instituto está licenciado.";
  }
  return `${career.duracion_anios} años de formación universitaria · bachiller y título profesional.`;
}

const WORK_CONTEXT_LABELS: Record<string, string> = {
  campo: "Campo",
  clinica: "Clínica / hospital",
  cocina: "Cocina",
  colegio: "Aula / colegio",
  comunidad: "Comunidad",
  creativo: "Estudio creativo",
  internacional: "Entorno global",
  investigacion: "Investigación",
  laboratorio: "Laboratorio",
  medios: "Medios",
  naturaleza: "Naturaleza",
  negocios: "Empresas",
  obra: "Obra",
  oficina: "Oficina",
  planta: "Planta industrial",
  sector_publico: "Sector público",
  servicios: "Hotelería / servicio",
  taller: "Taller",
  tecnologia: "Entorno digital",
  tribunales: "Tribunales",
};

/**
 * Traduce los entornos reales (`entornos`, eje Work Context de O*NET)
 * a etiquetas legibles en español sin reducir la carrera a un único puesto.
 */
export function getCareerWorkContexts(entornos?: string[]): string[] {
  if (!entornos || entornos.length === 0) return [];
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const raw of entornos) {
    const label = WORK_CONTEXT_LABELS[raw.trim().toLowerCase()];
    if (label && !seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }
  return labels;
}
