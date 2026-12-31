export interface ResourceLinkItem {
  title: string;
  provider: string;
  description: string;
  href: string;
  tag: string;
}

export interface CareerResourcesBundle {
  plataformas: ResourceLinkItem[];
  beneficios: ResourceLinkItem[];
  instituciones: ResourceLinkItem[];
  becas: ResourceLinkItem[];
  eventos: ResourceLinkItem[];
}

const OFFICIAL_INSTITUTIONS_UNIV: ResourceLinkItem[] = [
  {
    title: "Buscador TUNI.PE (SUNEDU)",
    provider: "SUNEDU · Perú",
    description:
      "Verifica universidades licenciadas, sedes autorizadas y programas vigentes por región.",
    href: "https://www.tuni.pe/",
    tag: "Oficial",
  },
  {
    title: "Mi Carrera (MTPE)",
    provider: "Ministerio de Trabajo",
    description:
      "Compara ingresos referenciales, demanda laboral e instituciones en Perú.",
    href: "https://micarrera.trabajo.gob.pe/",
    tag: "Mercado Perú",
  },
];

const OFFICIAL_INSTITUTIONS_TECH: ResourceLinkItem[] = [
  {
    title: "Institutos y Escuelas Licenciadas (MINEDU)",
    provider: "MINEDU · Ley 30512",
    description:
      "Consulta IEST y EEST públicos o privados licenciados y opciones de convalidación.",
    href: "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
    tag: "Oficial",
  },
  {
    title: "Mi Carrera (MTPE)",
    provider: "Ministerio de Trabajo",
    description:
      "Revisa demanda formal e ingresos referenciales para programas técnicos en Perú.",
    href: "https://micarrera.trabajo.gob.pe/",
    tag: "Mercado Perú",
  },
];

const OFFICIAL_SCHOLARSHIPS: ResourceLinkItem[] = [
  {
    title: "Beca 18 (PRONABEC)",
    provider: "PRONABEC · Perú",
    description:
      "Beca integral para estudios universitarios o técnicos en instituciones elegibles (cubre estudios y manutención según convocatoria).",
    href: "https://www.pronabec.gob.pe/beca-18/",
    tag: "Pregrado / Técnica",
  },
  {
    title: "Beca Permanencia (PRONABEC)",
    provider: "PRONABEC · Perú",
    description:
      "Apoyo económico de manutención para estudiantes de universidades públicas con buen rendimiento académico y situación vulnerable.",
    href: "https://www.pronabec.gob.pe/beca-permanencia/",
    tag: "Pregrado estatal",
  },
  {
    title: "Crédito Talento (PRONABEC)",
    provider: "PRONABEC · Perú",
    description:
      "Crédito educativo de condiciones preferenciales para culminar estudios superiores en instituciones elegibles.",
    href: "https://www.pronabec.gob.pe/credito-talento/",
    tag: "Financiamiento",
  },
  {
    title: "Intercambio Alianza del Pacífico",
    provider: "Plataforma de Movilidad",
    description:
      "Becas de intercambio académico entre Perú, Chile, Colombia y México para estudiantes de pregrado y posgrado en instituciones participantes.",
    href: "https://becas.alianzapacifico.net/",
    tag: "Intercambio",
  },
  {
    title: "Erasmus+ (Unión Europea)",
    provider: "Comisión Europea",
    description:
      "Oportunidades de movilidad, másteres conjuntos y formación internacional financiadas por la UE según convocatoria vigente.",
    href: "https://erasmus-plus.ec.europa.eu/",
    tag: "Intercambio / Posgrado",
  },
  {
    title: "Beca Generación del Bicentenario",
    provider: "PRONABEC · Perú",
    description:
      "Beca de posgrado (maestría o doctorado) en universidades extranjeras elegibles para egresados con alto rendimiento.",
    href: "https://www.pronabec.gob.pe/beca-generacion-bicentenario/",
    tag: "Posgrado",
  },
  {
    title: "Becas Fulbright Perú",
    provider: "Comisión Fulbright",
    description:
      "Financiamiento para estudios de posgrado e investigación en EE. UU. con requisitos de inglés y trayectoria académica.",
    href: "https://www.fulbright.pe/",
    tag: "Posgrado",
  },
  {
    title: "Becas Chevening (Reino Unido)",
    provider: "Gobierno del Reino Unido",
    description:
      "Becas completas de maestría de 1 año en Reino Unido para profesionales con experiencia laboral y liderazgo.",
    href: "https://www.chevening.org/",
    tag: "Posgrado",
  },
];

function getTransitBenefit(isTech: boolean): ResourceLinkItem {
  return isTech
    ? {
        title: "Medio pasaje en institutos (Ley N.º 26271)",
        provider: "MINEDU · Perú",
        description:
          "Hasta 50% de descuento en transporte público urbano e interurbano (lun.–sáb., 5:00 a. m. a medianoche) con carné tramitado por tu instituto autorizado.",
        href: "https://www.gob.pe/minedu",
        tag: "Derecho legal",
      }
    : {
        title: "Carné Universitario y medio pasaje (Ley N.º 26271)",
        provider: "SUNEDU · Perú",
        description:
          "Hasta 50% de descuento en transporte público (lun.–sáb., 5:00 a. m. a medianoche) y tarifas reducidas en museos o eventos culturales.",
        href: "https://enlinea.sunedu.gob.pe/",
        tag: "Derecho legal",
      };
}

/**
 * Beneficios confirmados transversales por modalidad.
 * Las licencias de software específicas por carrera se curarán 1 a 1 (C01–C40)
 * para evitar recomendaciones irrelevantes por área amplia (ej. CAD en Marketing).
 */
function getStudentBenefits(_area: string, isTech: boolean): ResourceLinkItem[] {
  return [getTransitBenefit(isTech)];
}

const AREA_PLATFORMS: Record<string, ResourceLinkItem[]> = {
  Tecnología: [
    {
      title: "freeCodeCamp (Español)",
      provider: "freeCodeCamp",
      description:
        "Cursos prácticos gratuitos de programación web, Python y análisis de datos desde cero.",
      href: "https://www.freecodecamp.org/espanol/",
      tag: "Gratis",
    },
    {
      title: "CS50x — Introducción a Ciencias de la Computación",
      provider: "Harvard / edX",
      description:
        "Curso abierto de referencia mundial para probar si disfrutas resolver problemas con código.",
      href: "https://cs50.harvard.edu/x/",
      tag: "Curso abierto",
    },
    {
      title: "Capacítate para el Empleo — TI y Datos",
      provider: "Fundación Carlos Slim",
      description:
        "Módulos cortos en español sobre redes, soporte, programación y ciberseguridad básica.",
      href: "https://capacitateparaelempleo.org/",
      tag: "En español",
    },
  ],
  Ingeniería: [
    {
      title: "Khan Academy — Matemática y Física",
      provider: "Khan Academy",
      description:
        "Refuerzo interactivo en cálculo, física, electricidad y álgebra usados en los primeros ciclos.",
      href: "https://es.khanacademy.org/",
      tag: "Gratis",
    },
    {
      title: "Tinkercad — Circuitos y Diseño 3D",
      provider: "Autodesk",
      description:
        "Simulador gratuito en navegador para armar circuitos, Arduino y piezas 3D sin comprar equipo.",
      href: "https://www.tinkercad.com/",
      tag: "Práctico",
    },
    {
      title: "MIT OpenCourseWare (Ingeniería)",
      provider: "MIT",
      description:
        "Clases y guías abiertas para explorar proyectos reales de ingeniería civil, industrial o mecánica.",
      href: "https://ocw.mit.edu/",
      tag: "Abierto",
    },
  ],
  Salud: [
    {
      title: "Khan Academy — Biología y Salud",
      provider: "Khan Academy",
      description:
        "Bases de anatomía, fisiología y biología celular explicadas con ejercicios visuales.",
      href: "https://es.khanacademy.org/science/biology",
      tag: "Gratis",
    },
    {
      title: "Campus Virtual de Salud Pública (OPS)",
      provider: "OPS / OMS",
      description:
        "Cursos gratuitos de introducción en salud pública, prevención y atención primaria en Latinoamérica.",
      href: "https://campus.paho.org/es",
      tag: "Oficial OPS",
    },
    {
      title: "Capacítate para el Empleo — Salud",
      provider: "Fundación Carlos Slim",
      description:
        "Cursos introductorios de primeros auxilios, nutrición básica y orientación en cuidado de personas.",
      href: "https://capacitateparaelempleo.org/",
      tag: "En español",
    },
  ],
  Negocios: [
    {
      title: "Crece con Google",
      provider: "Google",
      description:
        "Cursos gratuitos de marketing digital, analítica y herramientas para emprendimiento y gestión.",
      href: "https://crece.withgoogle.com/",
      tag: "Gratis",
    },
    {
      title: "Khan Academy — Finanzas y Economía",
      provider: "Khan Academy",
      description:
        "Fundamentos de microeconomía, finanzas personales, tasas de interés y contabilidad inicial.",
      href: "https://es.khanacademy.org/economics-finance-domain",
      tag: "Base clave",
    },
    {
      title: "Tu Empresa — Recursos para emprender",
      provider: "PRODUCE · Perú",
      description:
        "Guías prácticas de formalización, gestión comercial y desarrollo de negocios en Perú.",
      href: "https://www.gob.pe/tuempresa",
      tag: "Perú",
    },
  ],
  "Arte y diseño": [
    {
      title: "Figma — Plan educativo y tutoriales",
      provider: "Figma",
      description:
        "Herramienta estándar para diseño digital, interfaces web y prototipos interactivos.",
      href: "https://www.figma.com/education/",
      tag: "Estándar",
    },
    {
      title: "Blender — Modelado y animación 3D",
      provider: "Blender Foundation",
      description:
        "Software profesional 100% gratuito para explorar 3D, arquitectura visual y animación.",
      href: "https://www.blender.org/",
      tag: "Software libre",
    },
    {
      title: "Google Arts & Culture",
      provider: "Google",
      description:
        "Archivo interactivo de arte, diseño, arquitectura e historia visual de museos del mundo.",
      href: "https://artsandculture.google.com/",
      tag: "Referencia",
    },
  ],
  Industria: [
    {
      title: "Capacítate para el Empleo — Industria y Oficios",
      provider: "Fundación Carlos Slim",
      description:
        "Módulos prácticos de electricidad, mantenimiento, logística, mecánica y seguridad industrial.",
      href: "https://capacitateparaelempleo.org/",
      tag: "En español",
    },
    {
      title: "Tinkercad — Prototipado y electrónica",
      provider: "Autodesk",
      description:
        "Simulación gratuita de tableros, sensores y piezas técnicas directo en el navegador.",
      href: "https://www.tinkercad.com/",
      tag: "Práctico",
    },
    {
      title: "Portal Empleos Perú — Capacitación",
      provider: "MTPE · Perú",
      description:
        "Cursos virtuales gratuitos certificados por el Ministerio de Trabajo del Perú.",
      href: "https://www.empleosperu.gob.pe/",
      tag: "Certificado",
    },
  ],
  Servicios: [
    {
      title: "Portal Empleos Perú — Capacitación",
      provider: "MTPE · Perú",
      description:
        "Cursos cortos gratuitos en atención al cliente, gestión de servicios, turismo y empleabilidad.",
      href: "https://www.empleosperu.gob.pe/",
      tag: "Perú",
    },
    {
      title: "MINCETUR — Turismo y Gastronomía",
      provider: "MINCETUR · Perú",
      description:
        "Información oficial del sector turismo, hotelería y normativa de servicios en Perú.",
      href: "https://www.gob.pe/mincetur",
      tag: "Sector Perú",
    },
    {
      title: "Capacítate para el Empleo — Servicios y Turismo",
      provider: "Fundación Carlos Slim",
      description:
        "Cursos prácticos en gastronomía básica, hospitalidad, cocina y operación turística.",
      href: "https://capacitateparaelempleo.org/",
      tag: "En español",
    },
  ],
  "Sociales y comunicación": [
    {
      title: "Coursera — Cursos gratuitos en modo oyente",
      provider: "Coursera / Universidades",
      description:
        "Explora clases de comunicación, derecho, psicología o educación sin pagar certificado.",
      href: "https://www.coursera.org/",
      tag: "Modo oyente",
    },
    {
      title: "PerúEduca — Recursos abiertos",
      provider: "MINEDU · Perú",
      description:
        "Materiales educativos, orientación y cursos abiertos del Ministerio de Educación.",
      href: "https://www.perueduca.pe/",
      tag: "Perú",
    },
    {
      title: "SPIJ — Normas legales del Perú",
      provider: "MINJUSDH · Perú",
      description:
        "Consulta leyes reales del Perú para familiarizarte con lectura jurídica y gestión pública.",
      href: "https://spij.minjus.gob.pe/",
      tag: "Oficial",
    },
  ],
};

const AREA_EVENTS: Record<string, ResourceLinkItem[]> = {
  Tecnología: [
    {
      title: "CONCYTEC — Semana de la Ciencia y ferias escolares",
      provider: "CONCYTEC · Perú",
      description:
        "Convocatorias abiertas de ciencia, tecnología, clubes de ciencia y ferias juveniles en Perú.",
      href: "https://www.gob.pe/concytec",
      tag: "Convocatorias",
    },
    {
      title: "PRONABEC — Ferias y charlas de orientación",
      provider: "PRONABEC",
      description:
        "Calendario de charlas virtuales y presenciales sobre postulación, becas y carreras.",
      href: "https://www.pronabec.gob.pe/",
      tag: "Charlas",
    },
  ],
  Ingeniería: [
    {
      title: "CONCYTEC — Ferias EUREKA y ciencia aplicada",
      provider: "CONCYTEC · Perú",
      description:
        "Espacios escolares y juveniles de innovación, robótica e ingeniería en todo el país.",
      href: "https://www.gob.pe/concytec",
      tag: "Ferias",
    },
    {
      title: "PRONABEC — Charlas de orientación y becas",
      provider: "PRONABEC",
      description:
        "Eventos gratuitos para conocer requisitos de admisión y financiamiento.",
      href: "https://www.pronabec.gob.pe/",
      tag: "Charlas",
    },
  ],
};

const DEFAULT_EVENTS: ResourceLinkItem[] = [
  {
    title: "PRONABEC — Ferias vocacionales y charlas",
    provider: "PRONABEC · Perú",
    description:
      "Revisa transmisiones y ferias de orientación vocacional y becas vigentes a nivel nacional.",
    href: "https://www.pronabec.gob.pe/",
    tag: "Ferias",
  },
  {
    title: "PerúEduca — Eventos y orientación vocacional",
    provider: "MINEDU · Perú",
    description:
      "Talleres, webinars y actividades abiertas para estudiantes de 4.º y 5.º de secundaria.",
    href: "https://www.perueduca.pe/",
    tag: "Escolar",
  },
];

export function getBenefitHighlights(_area: string, tipo: string): string[] {
  return tipo === "Programa técnico" ? ["Medio pasaje IEST"] : ["Medio pasaje"];
}

export function getCareerResources(
  area: string,
  tipo: string
): CareerResourcesBundle {
  const isTech = tipo === "Programa técnico";
  return {
    plataformas: AREA_PLATFORMS[area] ?? AREA_PLATFORMS["Negocios"],
    beneficios: getStudentBenefits(area, isTech),
    instituciones: isTech
      ? OFFICIAL_INSTITUTIONS_TECH
      : OFFICIAL_INSTITUTIONS_UNIV,
    becas: OFFICIAL_SCHOLARSHIPS,
    eventos: AREA_EVENTS[area] ?? DEFAULT_EVENTS,
  };
}
