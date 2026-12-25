import type { CareerId, RutaRecomendada } from "./schemas";
import { getCareerMarketContext } from "./career-market-meta";
import { cleanUiCopy } from "./career-ui-meta";

export interface RouteDeepDive {
  primerosDosCiclos: {
    cursosBase: string[];
    cursosMineduRelacionados: string[];
    queFrustraAlInicio: string;
  };
  financiamientoPeru: {
    tieneOfertaPublica: boolean;
    rutaPublica: string;
    beca18Tip: string;
    puenteModular: string;
    enlacesOficiales: { label: string; href: string }[];
  };
  realidadLaboral: {
    primerRolTipico: string;
    mientrasEstudias: string;
    independenciaYRemoto: string;
    iaVsHumano: {
      automatiza: string;
      ventajaHumana: string;
    };
  };
}

const AREA_EARLY_COURSES: Record<string, string[]> = {
  Tecnología: [
    "Lógica de programación y algoritmos básicos",
    "Matemática aplicada o discreta",
    "Fundamentos de hardware, redes o bases de datos",
    "Inglés técnico de lectura (manuales y documentación)",
  ],
  Ingeniería: [
    "Cálculo inicial y física aplicada",
    "Dibujo técnico / CAD básico",
    "Introducción a la ingeniería y seguridad industrial",
    "Comunicación técnica y trabajo en laboratorio",
  ],
  Salud: [
    "Anatomía y fisiología humana",
    "Biología celular y bioquímica básica",
    "Ética en salud y atención inicial al paciente",
    "Prácticas supervisadas de bioseguridad y primeros auxilios",
  ],
  Negocios: [
    "Contabilidad básica y estados financieros",
    "Fundamentos de administración y costos",
    "Matemática financiera y hojas de cálculo",
    "Comunicación ejecutiva y análisis de casos peruanos",
  ],
  "Sociales y comunicación": [
    "Lectura crítica y redacción argumentativa",
    "Historia peruana, ética o fundamentos jurídicos/sociales",
    "Metodología de investigación y fuentes confiables",
    "Oratoria, entrevista o mediación en casos reales",
  ],
  "Arte y diseño": [
    "Fundamentos de composición, color y dibujo",
    "Historia visual y referencias culturales locales",
    "Herramientas digitales de diseño o maquetación",
    "Crítica de taller y defensa de portafolio",
  ],
  Industria: [
    "Seguridad industrial y lectura de planos/diagramas",
    "Electricidad, mecánica o metrología básica",
    "Taller práctico con instrumentos y mantenimiento",
    "Control de calidad y trabajo en equipo en planta",
  ],
  Servicios: [
    "Atención y experiencia del cliente / hospitalidad",
    "Costeo operativo y organización de eventos o rutas",
    "Inglés aplicado a servicios y cultura local",
    "Gestión de imprevistos y protocolos de calidad",
  ],
};

const AREA_EARLY_FRICTION: Record<string, string> = {
  Tecnología:
    "Muchos se frustran al inicio cuando un programa pequeño falla por un detalle mínimo o cuando toca leer documentación en inglés; es parte normal del oficio.",
  Ingeniería:
    "Los dos primeros ciclos suelen sentirse teóricos (cálculo, física y normas) antes de ver proyectos grandes en obra, planta o laboratorio.",
  Salud:
    "El volumen de memoria inicial (anatomía, términos clínicos) exige constancia diaria antes de pasar al contacto más amplio con pacientes.",
  Negocios:
    "Al inicio hay menos 'grandes decisiones estratégicas' y más orden numérico: Excel, costos, reportes y lectura paciente de datos reales.",
  "Sociales y comunicación":
    "La carga de lectura, redacción y revisión de fuentes puede ser pesada si esperabas solo debate oral o trabajo de campo desde el primer día.",
  "Arte y diseño":
    "Recibir críticas directas sobre tus entregas y repetir bocetos varias veces hasta resolver la necesidad de un cliente suele chocar al principio.",
  Industria:
    "Los turnos de taller exigen disciplina de seguridad, postura física y precisión manual; no se aprueba solo memorizando diapositivas.",
  Servicios:
    "Los horarios pueden ser rotativos (fines de semana o feriados) y manejar clientes molestos con calma requiere paciencia real.",
};

const CAREER_EARLY_FRICTION_OVERRIDES: Partial<Record<CareerId, string>> = {
  C01: "En Ingeniería de Sistemas los dos primeros ciclos mezclan matemática universitaria exigente con lógica de programación; varios se desaniman si esperaban solo 'armar apps' desde la semana 1.",
  C03: "Al inicio pasarás más tiempo entendiendo lógica, estructuras de datos y depurando errores simples que creando pantallas vistosas.",
  C10: "En Ingeniería de Minas conviene validar desde el inicio tu comodidad con física, trabajo en altura o campamentos mineros en regiones del Perú.",
  C11: "En Medicina los primeros años combinan estudio intensivo de ciencias básicas y larga duración (mínimo 7 años en el catálogo); exige hábitos sostenidos antes de prácticas clínicas amplias.",
  C21: "En Derecho los dos primeros ciclos demandan mucha lectura densa, interpretación de normas y redacción precisa antes de entrar a audiencias o litigio.",
  C25: "En Arquitectura las maquetas, entregas nocturnas, presupuesto de materiales y crítica en taller suelen ser el mayor choque de los dos primeros ciclos.",
  C27: "En Desarrollo de Software (técnica) el ritmo es práctico desde el inicio: si no practicas por tu cuenta entre clases, es fácil quedarse atrás con errores de código.",
  C35: "En Gastronomía los primeros ciclos son físicos y exigentes en orden, higiene, tiempos y trabajo bajo presión en cocina; no todo es creatividad de platos.",
};

export function getRouteDeepDive(ruta: RutaRecomendada): RouteDeepDive {
  const c = ruta.datosOficialesCsv;
  const market = getCareerMarketContext(c);
  const tieneOfertaPublica = c.pension_mensual_min_soles_ref === 0;
  const isTech = c.tipo === "Programa técnico";

  const cursosBase =
    AREA_EARLY_COURSES[c.area] ?? AREA_EARLY_COURSES.Tecnología;
  const queFrustraAlInicio =
    CAREER_EARLY_FRICTION_OVERRIDES[ruta.carreraId] ??
    AREA_EARLY_FRICTION[c.area] ??
    "Los dos primeros ciclos suelen pedir adaptación en hábitos de estudio antes de llegar a los proyectos aplicados.";

  const rutaPublica = tieneOfertaPublica
    ? isTech
      ? "Cuenta con opción pública sin pensión mensual (S/ 0) en el catálogo de referencia. Verifica siempre que el instituto esté licenciado por MINEDU (al 1 de julio de 2026 había 51 institutos públicos licenciados de 246 totales)."
      : "Cuenta con oferta pública sin pensión mensual (S/ 0) en el catálogo de referencia. Considera preparación para admisión, materiales, pasajes y eventual mudanza regional en TUNI.PE."
    : ruta.rutaModular.carreraRelacionadaNombre
      ? `En el catálogo de referencia no figura opción pública directa para este programa (desde S/ ${c.pension_mensual_min_soles_ref}/mes en privada). Puedes evaluar Beca 18 o iniciar por la ruta puente ${cleanUiCopy(ruta.rutaModular.carreraRelacionadaNombre)} y luego convalidar.`
      : `En el catálogo de referencia figura solo oferta privada (desde S/ ${c.pension_mensual_min_soles_ref}/mes). Revisa convocatorias de Beca 18 o compara alternativas públicas afines en TUNI.PE.`;

  const puenteModular = ruta.rutaModular.carreraRelacionadaNombre
    ? `${cleanUiCopy(ruta.rutaModular.notaHonesta)} Antes de matricularte, pide por escrito si existe convenio vigente de convalidación (Ley 30512).`
    : isTech
      ? "Como programa técnico de 3 años, te permite trabajar más pronto. Si luego buscas grado universitario, pregunta por convenios escritos de convalidación (Ley 30512) con universidades licenciadas."
      : "Al ser carrera universitaria directa, revisa si existen certificaciones intermedias o prácticas preprofesionales desde mitad de carrera para ganar experiencia real.";

  const firstRole = c.salidas_laborales[0]
    ? `Rol inicial frecuente: ${c.salidas_laborales[0]} (practicante o asistente junior).`
    : "Rol inicial frecuente: asistente o practicante en el área.";

  return {
    primerosDosCiclos: {
      cursosBase,
      cursosMineduRelacionados: c.cursos_relacionados,
      queFrustraAlInicio,
    },
    financiamientoPeru: {
      tieneOfertaPublica,
      rutaPublica,
      beca18Tip:
        "Beca 18 (PRONABEC) cubre pensión, matrícula y manutención mensual según escala vigente de PRONABEC (referencia estimada ~S/ 1,260/mes si migras) para estudiantes elegibles con alto rendimiento y vulnerabilidad o modalidades especiales. Revisa requisitos del año vigente.",
      puenteModular,
      enlacesOficiales: [
        { label: "TUNI.PE (SUNEDU)", href: "https://www.tuni.pe/" },
        {
          label: "IEST licenciados (MINEDU)",
          href: "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
        },
        {
          label: "Beca 18 (PRONABEC)",
          href: "https://www.pronabec.gob.pe/beca-18/",
        },
      ],
    },
    realidadLaboral: {
      primerRolTipico: firstRole,
      mientrasEstudias: market.oportunidadesEstudiando,
      independenciaYRemoto: `Independencia: ${market.nivelIndependencia.nivel} (${market.nivelIndependencia.resumen}) · Exterior/remoto: ${market.proyeccionExterior.nivel} (${market.proyeccionExterior.resumen})`,
      iaVsHumano: {
        automatiza:
          ruta.radarIa.automatiza[0] ?? "Tareas repetitivas y borradores iniciales.",
        ventajaHumana:
          ruta.radarIa.habilidadesHumanas[0] ??
          "Criterio profesional y validación en contextos reales.",
      },
    },
  };
}
