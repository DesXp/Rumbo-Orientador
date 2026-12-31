/**
 * Curación en español simple (15–17 años, Perú) basada en la taxonomía oficial
 * ESCO (Comisión Europea) e ISCO-08 descargada en `data/processed/esco-conocimientos.json`.
 *
 * - Capa complementaria separada: NO altera `data/raw/manantial-carreras.csv`.
 * - Evita homónimos europeos o términos burocráticos poco claros para escolares.
 * - Fuente: Comisión Europea — ESCO (https://ec.europa.eu/esco/portal/home).
 */

export interface CareerEscoCurated {
  iscoCode: string | null;
  conocimientos: readonly string[];
  aptitudes: readonly string[];
}

export const CAREER_ESCO_PROFILES: Record<string, CareerEscoCurated> = {
  C01: {
    iscoCode: "2511",
    conocimientos: ["arquitectura de sistemas", "bases de datos", "ciclo de software"],
    aptitudes: ["analizar procesos de negocio", "modelar datos"],
  },
  C02: {
    iscoCode: "2511",
    conocimientos: ["estadística aplicada", "consultas SQL", "extracción de datos"],
    aptitudes: ["limpiar y modelar datos", "explicar hallazgos"],
  },
  C03: {
    iscoCode: "2512",
    conocimientos: ["diseño orientado a objetos", "arquitectura de software", "pruebas"],
    aptitudes: ["diseñar procesos técnicos", "resolver fallos complejos"],
  },
  C04: {
    iscoCode: "2529",
    conocimientos: ["riesgos de red", "seguridad de sistemas", "gobernanza digital"],
    aptitudes: ["detectar vulnerabilidades", "proteger datos"],
  },
  C05: {
    iscoCode: "2152",
    conocimientos: ["circuitos electrónicos", "electricidad", "microcontroladores"],
    aptitudes: ["diseñar prototipos", "diagnosticar fallas técnicas"],
  },
  C06: {
    iscoCode: "2141",
    conocimientos: ["procesos de producción", "control de calidad", "planos técnicos"],
    aptitudes: ["optimizar operaciones", "coordinar equipos"],
  },
  C07: {
    iscoCode: "2142",
    conocimientos: ["métodos constructivos", "normativa de obra", "planos estructurales"],
    aptitudes: ["supervisar obra", "resolver problemas en terreno"],
  },
  C08: {
    iscoCode: "2144",
    conocimientos: ["mecánica aplicada", "dibujo técnico CAD", "procesos industriales"],
    aptitudes: ["modelar piezas mecánicas", "probar equipos"],
  },
  C09: {
    iscoCode: "2143",
    conocimientos: ["química ambiental", "normativa de contaminación", "salud pública"],
    aptitudes: ["evaluar impacto ambiental", "proponer mitigación"],
  },
  C10: {
    iscoCode: "2146",
    conocimientos: ["geología y minería", "seguridad minera", "planos de proyectos"],
    aptitudes: ["mejorar procesos extractivos", "planificar operaciones"],
  },
  C11: {
    iscoCode: "2211",
    conocimientos: ["anatomía y fisiología", "diagnóstico clínico", "salud pública"],
    aptitudes: ["escucha clínica", "toma de decisiones médicas"],
  },
  C12: {
    iscoCode: "5329",
    conocimientos: ["cuidados clínicos", "control de infecciones", "toma de muestras"],
    aptitudes: ["atención directa al paciente", "trabajo bajo presión"],
  },
  C13: {
    iscoCode: "2634",
    conocimientos: ["psicología del desarrollo", "evaluación conductual", "entrevista clínica"],
    aptitudes: ["orientar con empatía", "analizar conducta"],
  },
  C14: {
    iscoCode: "2261",
    conocimientos: ["anatomía bucal", "procedimientos clínicos", "bioseguridad"],
    aptitudes: ["destreza manual fina", "manejo del paciente"],
  },
  C15: {
    iscoCode: "2265",
    conocimientos: ["bioquímica alimentaria", "nutrición humana", "higiene alimentaria"],
    aptitudes: ["evaluar hábitos alimentarios", "acompañar cambios"],
  },
  C16: {
    iscoCode: "1120",
    conocimientos: ["planificación estratégica", "finanzas básicas", "gestión de empresas"],
    aptitudes: ["liderar equipos", "negociación ética"],
  },
  C17: {
    iscoCode: "2411",
    conocimientos: ["estados financieros", "tributación y leyes fiscales", "asientos contables"],
    aptitudes: ["detectar errores contables", "ordenar presupuestos"],
  },
  C18: {
    iscoCode: "2631",
    conocimientos: ["micro y macroeconomía", "estadística", "política fiscal"],
    aptitudes: ["análisis costo-beneficio", "interpretar indicadores"],
  },
  C19: {
    iscoCode: "2431",
    conocimientos: ["comercialización", "estrategia de precios", "investigación de mercado"],
    aptitudes: ["entender al consumidor", "gestionar campañas"],
  },
  C20: {
    iscoCode: "1324",
    conocimientos: ["comercio exterior", "normativa aduanera", "exportaciones"],
    aptitudes: ["negociación internacional", "planificar despachos"],
  },
  C21: {
    iscoCode: "2611",
    conocimientos: ["derecho civil y penal", "procedimientos judiciales", "normativa legal"],
    aptitudes: ["argumentación escrita y oral", "análisis de casos"],
  },
  C22: {
    iscoCode: "2642",
    conocimientos: ["técnicas de entrevista", "redacción informativa", "derechos de autor"],
    aptitudes: ["verificar fuentes", "comunicar con claridad"],
  },
  C23: {
    iscoCode: "2330",
    conocimientos: ["diseño curricular", "didáctica escolar", "dificultades de aprendizaje"],
    aptitudes: ["adaptar clases al grupo", "acompañar estudiantes"],
  },
  C24: {
    iscoCode: "2635",
    conocimientos: ["ciencias sociales", "derechos y políticas sociales", "mediación"],
    aptitudes: ["evaluar vulnerabilidades", "coordinar redes de apoyo"],
  },
  C25: {
    iscoCode: "2161",
    conocimientos: ["diseño arquitectónico", "planificación urbana", "reglamentos de obra"],
    aptitudes: ["interpretar necesidades del espacio", "elaborar planos"],
  },
  C26: {
    iscoCode: "2166",
    conocimientos: ["composición y tipografía", "edición digital", "derechos de autor"],
    aptitudes: ["identidad visual", "diseñar infografías y marcas"],
  },
  C27: {
    iscoCode: "2512",
    conocimientos: ["programación", "depuración de código", "control de versiones"],
    aptitudes: ["traducir requisitos a código", "construir prototipos"],
  },
  C28: {
    iscoCode: "2523",
    conocimientos: ["enrutado de redes", "seguridad de red", "administración de sistemas"],
    aptitudes: ["integrar infraestructura", "diagnosticar caídas"],
  },
  C29: {
    iscoCode: "3512",
    conocimientos: ["soporte de hardware", "sistemas operativos", "mesa de ayuda"],
    aptitudes: ["resolver incidentes", "explicar sin tecnicismos"],
  },
  C30: {
    iscoCode: "2513",
    conocimientos: ["estándares web (HTML/CSS)", "interfaces digitales", "depuración"],
    aptitudes: ["crear experiencias accesibles", "probar con usuarios"],
  },
  C31: {
    iscoCode: "3119",
    conocimientos: ["automatización", "control eléctrico", "mecatrónica"],
    aptitudes: ["leer planos técnicos", "ensayar y calibrar equipos"],
  },
  C32: {
    iscoCode: "7231",
    conocimientos: ["mecánica automotriz", "diagnóstico electrónico", "seguridad vehicular"],
    aptitudes: ["detectar fallas de motor", "mantener registros técnicos"],
  },
  C33: {
    iscoCode: "7412",
    conocimientos: ["electricidad industrial", "planos de cableado", "seguridad eléctrica"],
    aptitudes: ["instalar tableros", "inspeccionar suministros"],
  },
  C34: {
    iscoCode: "5321",
    conocimientos: ["principios de enfermería", "higiene hospitalaria", "atención básica"],
    aptitudes: ["cuidado presencial", "observar signos del paciente"],
  },
  C35: {
    iscoCode: "3434",
    conocimientos: ["técnicas culinarias", "inocuidad alimentaria", "costeo de cocina"],
    aptitudes: ["trabajar bajo presión", "organizar producción diaria"],
  },
  C36: {
    iscoCode: "4110",
    conocimientos: ["gestión administrativa", "contabilidad básica", "manejo confidencial"],
    aptitudes: ["organizar documentación", "coordinar trámites"],
  },
  C37: {
    iscoCode: "3313",
    conocimientos: ["técnicas contables", "legislación fiscal", "amortización"],
    aptitudes: ["gestionar libros contables", "preparar balances"],
  },
  C38: {
    iscoCode: "2141",
    conocimientos: ["cadena de suministro", "inventarios", "logística sostenible"],
    aptitudes: ["coordinar entregas", "resolver cuellos de botella"],
  },
  C39: {
    iscoCode: "2431",
    conocimientos: ["marketing de contenidos", "comercio electrónico", "analítica digital"],
    aptitudes: ["planificar campañas", "medir resultados"],
  },
  C40: {
    iscoCode: "1411",
    conocimientos: ["gestión hotelera", "turismo local", "servicio al huésped"],
    aptitudes: ["coordinar atención", "resolver imprevistos en vivo"],
  },
};

export function getCareerEscoProfile(careerId: string): CareerEscoCurated | null {
  return CAREER_ESCO_PROFILES[careerId] ?? null;
}

export function formatEscoLine(items: readonly string[] | undefined): string {
  if (!items || items.length === 0) return "";
  const joined = items.join(", ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}
