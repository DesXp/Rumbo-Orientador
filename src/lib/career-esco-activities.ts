import type { ActivityDomainId } from "@/lib/career-guidance-tags";

export interface EscoSecondaryActivity {
  domain: ActivityDomainId;
  /** Cantidad de habilidades esenciales (u opcionales en C06/C08) en ESCO S1–S8. */
  escoCount: number;
  /** Resumen breve en español simple basado en los títulos reales de ESCO. */
  reason: string;
}

/**
 * Actividades secundarias reales auditadas desde la jerarquía ESCO S1–S8
 * (`data/processed/esco-actividades.json`, Comisión Europea — acceso abierto).
 *
 * - Capa complementaria separada: NO modifica `data/raw/manantial-carreras.csv`.
 * - Excluye subcódigos ruidosos: S3.3 (normativa/EPP), S2.8 (inspección/KPIs),
 *   S5.6 (CAD/ofimática), S1.13 (redacción técnica/contable) y S1.2 (enlace).
 * - Máximo 2 ejes secundarios por carrera (>= 2 habilidades reales auditadas),
 *   sin duplicar el eje principal de `getCareerActivityDomain`.
 */
export const CAREER_ESCO_SECONDARY_ACTIVITIES: Record<
  string,
  readonly EscoSecondaryActivity[]
> = {
  // Tecnología
  C01: [
    { domain: "gestion", escoCount: 4, reason: "procesos empresariales y estudios de viabilidad" },
  ],
  C03: [
    { domain: "diseno", escoCount: 4, reason: "arquitectura y diseño de software" },
    { domain: "gestion", escoCount: 2, reason: "supervisar el desarrollo de proyectos" },
  ],
  C27: [
    { domain: "gestion", escoCount: 3, reason: "planificar proyectos y migraciones" },
    { domain: "diseno", escoCount: 2, reason: "diagramas de flujo y patrones de diseño" },
  ],
  C29: [
    { domain: "personas", escoCount: 4, reason: "soporte directo y atención a usuarios" },
    { domain: "gestion", escoCount: 2, reason: "priorizar solicitudes y calendario" },
  ],
  C30: [
    { domain: "codigo", escoCount: 6, reason: "lenguajes web, depuración e interfaz" },
  ],

  // Ingeniería
  C05: [
    { domain: "diseno", escoCount: 4, reason: "diseño de sistemas y circuitos electrónicos" },
    { domain: "gestion", escoCount: 3, reason: "presupuestos y estudios de viabilidad" },
  ],
  C06: [
    { domain: "diseno", escoCount: 4, reason: "diseños técnicos y prototipos de producción" },
  ],
  C07: [
    { domain: "diseno", escoCount: 4, reason: "requisitos y medidas en diseño estructural" },
    { domain: "gestion", escoCount: 3, reason: "supervisar proyectos, cálculos y viabilidad" },
  ],
  C08: [
    { domain: "diseno", escoCount: 4, reason: "modelos virtuales y prototipos mecánicos" },
  ],
  C09: [
    { domain: "diseno", escoCount: 2, reason: "modificar y aprobar diseños técnicos" },
    { domain: "gestion", escoCount: 2, reason: "estrategias de recuperación ambiental" },
  ],
  C10: [
    { domain: "gestion", escoCount: 8, reason: "supervisar operaciones y decisiones mineras" },
  ],

  // Salud
  C11: [
    { domain: "gestion", escoCount: 2, reason: "equipos multidisciplinarios y presupuestos" },
  ],
  C14: [
    { domain: "gestion", escoCount: 5, reason: "gestión de citas, equipo y estrategias" },
  ],
  C15: [
    { domain: "gestion", escoCount: 4, reason: "organizar planes y estrategias nutricionales" },
  ],

  // Negocios
  C16: [
    { domain: "codigo", escoCount: 2, reason: "análisis de indicadores y datos de negocio" },
  ],
  C17: [
    { domain: "codigo", escoCount: 3, reason: "detección de errores y análisis financiero" },
  ],
  C18: [
    { domain: "codigo", escoCount: 2, reason: "análisis estadístico y tendencias económicas" },
  ],
  C19: [
    { domain: "personas", escoCount: 3, reason: "asesoría y atención a consultas de clientes" },
    { domain: "codigo", escoCount: 2, reason: "análisis de mercado y datos externos" },
  ],
  C20: [
    { domain: "codigo", escoCount: 3, reason: "análisis de riesgo y datos comerciales" },
  ],
  C38: [
    { domain: "codigo", escoCount: 8, reason: "análisis de datos y redes de transporte" },
  ],

  // Sociales y comunicación
  C21: [
    { domain: "gestion", escoCount: 2, reason: "negociación en asuntos jurídicos" },
  ],
  C24: [
    { domain: "gestion", escoCount: 9, reason: "planificar y coordinar programas sociales" },
  ],

  // Arte y diseño
  C25: [
    { domain: "gestion", escoCount: 3, reason: "negociación y recursos de obra" },
    { domain: "personas", escoCount: 2, reason: "identificar necesidades del cliente" },
  ],
  C39: [
    { domain: "gestion", escoCount: 10, reason: "estrategias de marketing y campañas" },
    { domain: "codigo", escoCount: 4, reason: "analítica digital y gestión de contenidos" },
  ],

  // Industria y Servicios
  C31: [
    { domain: "diseno", escoCount: 2, reason: "prototipos y diseños técnicos de control" },
  ],
  C32: [
    { domain: "personas", escoCount: 2, reason: "explicar diagnósticos y atender clientes" },
  ],
  C35: [
    { domain: "equipos", escoCount: 5, reason: "equipos de cocina y herramientas de corte" },
  ],
  C40: [
    { domain: "gestion", escoCount: 11, reason: "gestión de ingresos y operación hotelera" },
  ],
};

export function getCareerEscoSecondaryActivities(
  careerId: string
): readonly EscoSecondaryActivity[] {
  return CAREER_ESCO_SECONDARY_ACTIVITIES[careerId] ?? [];
}
