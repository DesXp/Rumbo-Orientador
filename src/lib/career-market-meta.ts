import type { CareerCsvRow, CareerId } from "./schemas";

export interface DemandSignal {
  eje: "Demanda Perú" | "Tendencia global 2030" | "Fuerza social";
  resumen: string;
  fuente: string;
}

export interface SocialForce2030 {
  id: "envejecimiento" | "ia_habilidades" | "pertinencia_tecnica";
  etiquetaCorta: string;
  cifra: string;
  titulo: string;
  resumenCorto: string;
  detalle: string;
  impactoCarreras: string;
  fuente: string;
}

/**
 * 3 bloques verificados con separación explícita entre datos observados en Perú
 * (INEI, MTPE Mi Carrera / EDO 2025, MINEDU 2025-2026) y contexto global (WEF 2025).
 */
export const SOCIAL_FORCES_2030: readonly SocialForce2030[] = [
  {
    id: "envejecimiento",
    etiquetaCorta: "Contexto demográfico · Perú",
    cifra: "2040–2045 · 24,1% al 2050",
    titulo: "Perú envejece más rápido de lo que parece",
    resumenCorto:
      "El INEI y CEPLAN proyectan que hacia 2040–2045 las personas de 60+ años superarán a menores de 15 y llegarán a 24,1% de la población en 2050.",
    detalle:
      "Es una proyección demográfica oficial del INEI y CEPLAN para la población total del Perú (umbral 60+ años). No prueba por sí sola creación automática de empleo formal.",
    impactoCarreras:
      "Es contexto demográfico de largo plazo en Perú; a nivel global, grandes empleadores sí proyectan crecimiento en salud y cuidado (WEF 2025).",
    fuente: "INEI (Lib1743 / Lib1852) · CEPLAN Perú 2050",
  },
  {
    id: "ia_habilidades",
    etiquetaCorta: "Contexto global · No predicción Perú",
    cifra: "39% habilidades",
    titulo: "El trabajo cambia: cómo se combinan habilidades al 2030",
    resumenCorto:
      "A nivel mundial, grandes empleadores formales esperan que 39% de habilidades cambien entre 2025 y 2030 (+78M empleos netos globales).",
    detalle:
      "Encuesta global WEF 2025 a más de 1 000 grandes empresas (170M empleos creados y 92M desplazados; sin perfil específico de Perú). La transformación combina tecnología, demografía y economía, no solo IA.",
    impactoCarreras:
      "En la muestra global bajan tareas administrativas rutinarias y ganan fuerza datos, ciberseguridad, transición verde, criterio humano y aprendizaje continuo.",
    fuente: "WEF · Future of Jobs Report 2025 (contexto global)",
  },
  {
    id: "pertinencia_tecnica",
    etiquetaCorta: "Demanda formal y licenciamiento · Perú",
    cifra: "51 públicos licenciados",
    titulo: "Importa la carrera y elegir una institución licenciada",
    resumenCorto:
      "En 2025, empresas privadas formales (20+ trabajadores) proyectaron fuerte demanda técnica en Gestión, Mecánica, Marketing, Contabilidad y Sistemas; el MINEDU registra 51 institutos públicos licenciados (de 246 totales) frente a 343 IEST públicos.",
    detalle:
      "Los 343 IEST públicos ofrecieron 48 000 vacantes sin pensión mensual en 2025 (sujeto a admisión y gastos propios), y al 1 de julio de 2026 había 246 institutos licenciados por MINEDU (51 públicos y 195 privados).",
    impactoCarreras:
      "Verificar el licenciamiento vigente (MINEDU / SUNEDU) y revisar la demanda formal en Mi Carrera protege tu tiempo y presupuesto familiar.",
    fuente: "MTPE Mi Carrera (EDO 2025) · MINEDU (2025–2026)",
  },
] as const;

export interface CareerMarketContext {
  demandaNivel: string;
  senialCorta2030: string;
  fuenteDemanda: string;
  senialesDemanda: DemandSignal[];
  alertaHonesta: string;
  nivelIndependencia: {
    nivel: "Alta" | "Media-Alta" | "Media";
    resumen: string;
  };
  proyeccionExterior: {
    nivel: "Alta (remoto/global)" | "Media-Alta (certificación)" | "Media (convalidación)";
    resumen: string;
  };
  competenciasClave: string[];
  proyectosTipicos: string[];
  oportunidadesEstudiando: string;
  trabajoDependiente: string;
  trabajoIndependiente: string;
}

const AREA_MARKET_MAP: Record<string, CareerMarketContext> = {
  Tecnología: {
    demandaNivel: "Alta demanda en perfiles digitales, datos y ciberseguridad",
    senialCorta2030: "Alta demanda digital",
    fuenteDemanda: "MTPE Mi Carrera · WEF Future of Jobs 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Sistemas y Cómputo lideró el Top universitario (5 226 puestos proyectados) y figuró en el Top 5 técnico (2 132) en empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empresas proyectan mayor demanda en habilidades de IA, datos, software y ciberseguridad al 2030.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La digitalización de banca, comercios y servicios impulsa perfiles técnicos y universitarios con portafolio comprobable.",
        fuente: "Contexto sectorial",
      },
    ],
    alertaHonesta:
      "El código repetitivo se automatiza rápido: la empleabilidad exige inglés técnico, arquitectura, seguridad y portafolio real.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy viable como freelance, consultor remoto o creando productos digitales propios.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "Alta demanda remota desde Perú para empresas de EE. UU., Europa y LatAm con inglés B2+.",
    },
    competenciasClave: [
      "Pensamiento lógico y resolución de problemas",
      "Aprendizaje continuo de herramientas y código",
      "Inglés técnico y trabajo en equipo ágil",
      "Criterio de seguridad y arquitectura",
    ],
    proyectosTipicos: [
      "App web o móvil funcional para resolver un problema local",
      "Automatización de datos, APIs o tableros de control",
    ],
    oportunidadesEstudiando:
      "Freelance en soporte/web desde 3.er ciclo, hackathons y prácticas pagadas remotas.",
    trabajoDependiente:
      "Banca, fintech, retail, telecomunicaciones, startups y áreas TI del Estado.",
    trabajoIndependiente:
      "Desarrollo a medida, consultoría de datos/ciberseguridad y productos SaaS propios.",
  },
  Ingeniería: {
    demandaNivel: "Demanda sólida en infraestructura, procesos y transición verde",
    senialCorta2030: "Demanda sólida · verde",
    fuenteDemanda: "MTPE Mi Carrera · WEF 2025 · PRONABEC",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Construcción e Ingeniería Civil (3 647) e Ingeniería Industrial y de Procesos (2 702) figuraron en el Top 4 universitario de empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empleadores proyectan crecimiento en habilidades de ingeniería ambiental, energías renovables y sostenibilidad.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Proyectos de infraestructura, agua y eficiencia energética sostienen la necesidad de especialistas con licenciamiento SUNEDU.",
        fuente: "CEPLAN · Contexto sectorial",
      },
    ],
    alertaHonesta:
      "Combina cálculo riguroso con trabajo en campo y normativa de seguridad; verifica licenciamiento SUNEDU y laboratorios activos.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Tras ganar experiencia en obra o planta, permite consultoría técnica, peritajes o contratista.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Oportunidades en minería, energía e infraestructura internacional con certificaciones BIM/PMP e inglés.",
    },
    competenciasClave: [
      "Matemática aplicada y física práctica",
      "Diseño técnico, planos y control de calidad",
      "Seguridad industrial y trabajo en campo",
      "Gestión de proyectos y presupuestos",
    ],
    proyectosTipicos: [
      "Diseño de planos/modelos BIM y simulación de procesos productivos",
      "Optimización de costos, energía o seguridad en planta u obra",
    ],
    oportunidadesEstudiando:
      "Asistente de obra/planta, prácticas preprofesionales desde 6.º ciclo y proyectos de laboratorio.",
    trabajoDependiente:
      "Constructoras, minería, agroindustria, manufactura, energía y municipalidades.",
    trabajoIndependiente:
      "Supervisión técnica, peritajes, consultoría de seguridad industrial y contratista.",
  },
  Salud: {
    demandaNivel: "Demanda estructural sostenida (crece con el envejecimiento)",
    senialCorta2030: "Demanda estructural",
    fuenteDemanda: "INEI Demografía · WEF 2025 · MINSA",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Mantiene absorción en el sistema público y privado (MINSA, EsSalud y clínicas); aún no existen proyecciones oficiales de empleo formal al 2030 equivalentes a las globales.",
        fuente: "Contexto sanitario Perú",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empleadores esperan crecimiento en enfermería y cuidado al 2030, sobre todo en economías de altos ingresos.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Contexto demográfico nacional: el INEI y CEPLAN proyectan que hacia 2040–2045 los adultos de 60+ superarán a menores de 15 y llegarán a 24,1% de la población peruana en 2050.",
        fuente: "INEI (Lib1852) · CEPLAN",
      },
    ],
    alertaHonesta:
      "Alta exigencia vocacional, turnos rotativos y colegiatura/habilitación; Enfermería Técnica (3 años) exige instituto licenciado por MINEDU.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Permite atención domiciliaria, terapias, consultorio propio o teleorientación según especialidad.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Fuerte déficit global de enfermería y salud en Europa/Norteamérica; requiere homologar título e idioma.",
    },
    competenciasClave: [
      "Empatía clínica y escucha activa",
      "Precisión en protocolos y bioseguridad",
      "Resistencia emocional bajo presión",
      "Trabajo coordinado en equipos de salud",
    ],
    proyectosTipicos: [
      "Campañas preventivas de salud comunitaria y triaje en campo",
      "Protocolos de atención clínica, laboratorio o bienestar mental",
    ],
    oportunidadesEstudiando:
      "Voluntariado sanitario, internado clínico remunerado (último año) y apoyo en boticas/tópicos.",
    trabajoDependiente:
      "Hospitales MINSA/EsSalud, clínicas privadas, centros de salud rurales y laboratorios.",
    trabajoIndependiente:
      "Consultorio propio, atención domiciliaria, terapias especializadas y teleorientación.",
  },
  Negocios: {
    demandaNivel: "Alto volumen de puestos, pero con alta competencia entre egresados",
    senialCorta2030: "Alta oferta y demanda",
    fuenteDemanda: "MTPE Mi Carrera · WEF 2025 · OCDE",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Gestión y Administración (6 044 téc. / 3 822 univ.), Marketing (4 296 téc.) y Contabilidad (3 541 téc.) lideraron la demanda proyectada en empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global: grandes empleadores proyectan caídas en puestos administrativos rutinarios y mayor valor en analítica, gestión comercial y adaptación tecnológica.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Un título no garantiza trabajar en tu área: reportes del MTPE advierten alta inadecuación ocupacional entre jóvenes profesionales, por lo que conviene especializarse.",
        fuente: "MTPE · INEI",
      },
    ],
    alertaHonesta:
      "Al ser de las áreas con más egresados, diferenciarte requiere analítica (Excel/BI), inglés o especialización técnica licenciada.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Facilita lanzar emprendimiento propio, asesoría contable/tributaria o agencia comercial.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Comercio exterior, finanzas y marketing digital abren roles remotos o regionales con dominio de inglés y datos.",
    },
    competenciasClave: [
      "Análisis numérico, costos y orden financiero",
      "Negociación y comunicación persuasiva",
      "Manejo de Excel, CRM y analítica de datos",
      "Visión comercial y toma de decisiones",
    ],
    proyectosTipicos: [
      "Plan financiero, flujo de caja y costeo real para una pyme",
      "Estrategia de ventas digitales, exportación o logística aduanera",
    ],
    oportunidadesEstudiando:
      "Asistente contable/administrativo part-time, gestión de redes/ventas de negocios familiares.",
    trabajoDependiente:
      "Empresas comerciales, bancos, agencias de aduanas, estudios contables y consumo masivo.",
    trabajoIndependiente:
      "Estudio contable/tributario propio, agencia de marketing, comercio electrónico o asesoría pyme.",
  },
  "Sociales y comunicación": {
    demandaNivel: "Competitiva; exige especialización digital, docente o regulatoria",
    senialCorta2030: "Competitiva · especializar",
    fuenteDemanda: "MTPE Mi Carrera · MINEDU · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Educación mantiene demanda constante; Derecho y Comunicación tienen alta oferta de egresados y requieren nicho claro.",
        fuente: "MTPE Mi Carrera · MINEDU",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "La docencia presencial, mediación y verificación humana frente a desinformación/IA sostienen su valor.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Transformación educativa, regulación digital y gestión comunitaria demandan criterio ético y comunicación clara.",
        fuente: "OCDE · UNESCO",
      },
    ],
    alertaHonesta:
      "Área con alta saturación en puestos genéricos: revisa opción pública sin pensión y combínala con competencias digitales o idiomas.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Estudio jurídico propio, consultoría de comunicación, producción de contenidos o docencia particular.",
    },
    proyeccionExterior: {
      nivel: "Media (convalidación)",
      resumen: "Derecho es altamente local (leyes peruanas); Comunicación y Educación permiten proyectos digitales o posgrados fuera.",
    },
    competenciasClave: [
      "Redacción clara, argumentación y síntesis",
      "Investigación y verificación de fuentes",
      "Mediación, liderazgo comunitario y pedagogía",
      "Comunicación estratégica y herramientas digitales",
    ],
    proyectosTipicos: [
      "Producción de campañas audiovisuales, reportajes o material educativo",
      "Defensa de casos, mediación comunitaria o análisis regulatorio",
    ],
    oportunidadesEstudiando:
      "Secigra (Derecho), tutorías escolares pagadas, creación de contenido o prácticas en medios/ONGs.",
    trabajoDependiente:
      "Colegios, universidades, estudios jurídicos, medios, agencias, ONGs y sector público.",
    trabajoIndependiente:
      "Estudio jurídico propio, productora audiovisual, consultoría de marca o docencia privada.",
  },
  "Arte y diseño": {
    demandaNivel: "Oportunidad real cuando une creatividad con producto digital o UX",
    senialCorta2030: "Fuerte en diseño digital",
    fuenteDemanda: "PRONABEC–MINEDU · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En empleo formal, Arte y Humanidades promedia ingresos comparables a Administración/Salud cuando se vincula a diseño digital o arquitectura.",
        fuente: "PRONABEC · MINEDU",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "La IA acelera bocetos y banners, pero sube el valor de dirección creativa, experiencia de usuario (UX/UI) e identidad visual.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El comercio digital, marcas locales y urbanismo sostenible abren trabajo remoto y por proyectos si hay portafolio sólido.",
        fuente: "OIT · BID",
      },
    ],
    alertaHonesta:
      "No basta saber usar herramientas: el portafolio de proyectos reales y el enfoque en negocio/usuario marcan la diferencia.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy fuerte para trabajar por proyectos, abrir estudio creativo o vender servicios digitales.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "UX/UI, diseño digital, branding y modelado 3D permiten cobrar a clientes del extranjero con buen portafolio.",
    },
    competenciasClave: [
      "Criterio estético y dirección creativa",
      "Empatía con el usuario y accesibilidad",
      "Dominio de herramientas visuales (Figma/CAD/3D)",
      "Presentación de portafolio y trato con clientes",
    ],
    proyectosTipicos: [
      "Portafolio UX/UI, identidad visual de marca o remodelación de espacios",
      "Prototipos interactivos en Figma, modelado 3D y dirección de arte",
    ],
    oportunidadesEstudiando:
      "Encargos freelance de diseño gráfico/web desde 2.º año y concursos de arquitectura/diseño.",
    trabajoDependiente:
      "Agencias creativas, equipos de producto digital, estudios de arquitectura y retail.",
    trabajoIndependiente:
      "Estudio de diseño propio, freelance internacional remoto y proyectos de interiorismo.",
  },
  Industria: {
    demandaNivel: "Técnicos valorados y con demanda si te especializas en instituto licenciado",
    senialCorta2030: "Alta demanda técnica",
    fuenteDemanda: "MTPE Mi Carrera · PRONABEC · MINEDU",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Mecánica y Metalúrgica (5 738), Electricidad y Energía (1 553) y Electrónica y Automatización (974) figuraron en el Top 10 técnico proyectado por empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global: grandes empresas proyectan crecimiento en roles técnicos de campo, energía y mantenimiento frente a tareas administrativas rutinarias.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La tasa de actividad en educación superior no universitaria alcanzó 78,4% en Perú (II Trim. 2026), frente a 63,7% en secundaria.",
        fuente: "INEI (Empleo Nacional 2026)",
      },
    ],
    alertaHonesta:
      "Verifica siempre el licenciamiento y equipamiento del instituto: al 1 de julio de 2026, el MINEDU registraba 51 institutos públicos licenciados (de 246 totales) frente a 343 IEST públicos reportados en 2025.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Permite abrir taller técnico especializado, servicio de mantenimiento o contratista eléctrico/automotriz.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Alta demanda de técnicos en electricidad, automatización y mecánica en Chile, Canadá, Australia y Europa con certificación.",
    },
    competenciasClave: [
      "Diagnóstico técnico y lectura de planos/circuitos",
      "Destreza manual con equipos y sensores",
      "Protocolos estrictos de seguridad industrial",
      "Mantenimiento preventivo y resolución en campo",
    ],
    proyectosTipicos: [
      "Mantenimiento preventivo de tableros eléctricos, motores o maquinaria",
      "Automatización básica con PLC, sensores industriales y diagnóstico de fallas",
    ],
    oportunidadesEstudiando:
      "Prácticas duales remuneradas en taller o planta desde el 3.er ciclo técnico.",
    trabajoDependiente:
      "Plantas industriales, minería, concesionarios automotrices, puertos y empresas eléctricas.",
    trabajoIndependiente:
      "Taller técnico especializado propio, contratista de instalaciones eléctricas y mantenimiento.",
  },
  Servicios: {
    demandaNivel: "Demanda ligada a turismo regional, gastronomía e idiomas",
    senialCorta2030: "Crecimiento en turismo",
    fuenteDemanda: "MINCETUR · MTPE · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Gastronomía y Turismo/Hotelería ofrecen inserción rápida de 3 años y oportunidades en regiones turísticas (Cusco, Arequipa, Lima).",
        fuente: "MINCETUR · MTPE",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Reservas simples se automatizan, pero la hospitalidad humana, gestión de experiencias e idiomas siguen en demanda.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El turismo sostenible y el emprendimiento gastronómico permiten trabajar y emprender si dominas costeo y gestión.",
        fuente: "OIT · MINCETUR",
      },
    ],
    alertaHonesta:
      "Horarios exigentes en fines de semana y alta informalidad inicial: dominar inglés y gestión de costos eleva mucho tus ingresos.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy orientada a emprendimiento gastronómico, catering, agencia boutique o turismo local.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "La gastronomía peruana y la hotelería internacional abren pasantías y empleo en cruceros, hoteles y restaurantes fuera.",
    },
    competenciasClave: [
      "Hospitalidad, trato cálido y servicio al cliente",
      "Manejo de idiomas (inglés indispensable)",
      "Control de costos, inventarios y tiempos",
      "Trabajo rápido y ordenado en equipo",
    ],
    proyectosTipicos: [
      "Diseño de rutas turísticas sostenibles o gestión operativa de eventos",
      "Estandarización de cartas, costos de cocina y experiencia de cliente",
    ],
    oportunidadesEstudiando:
      "Trabajo part-time en hoteles, restaurantes, agencias de viajes o guías locales en temporada.",
    trabajoDependiente:
      "Cadenas hoteleras, restaurantes, cruceros, aerolíneas y operadores turísticos.",
    trabajoIndependiente:
      "Emprendimiento gastronómico propio, agencia boutique de turismo o catering de eventos.",
  },
};

const CAREER_MARKET_OVERRIDES: Partial<
  Record<CareerId, Partial<CareerMarketContext>>
> = {
  C10: {
    demandaNivel: "Demanda ligada a operaciones mineras, seguridad y planificación de yacimientos",
    senialCorta2030: "Demanda en operaciones mineras",
    alertaHonesta:
      "Implica trabajo en campo/campamento con regímenes atípicos y evaluación médica obligatoria; verifica licenciamiento SUNEDU y convenios de prácticas.",
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Operaciones mineras y consultoría en Chile, Canadá y Australia valoran experiencia en seguridad y planificación con inglés.",
    },
    proyectosTipicos: [
      "Planeamiento de operaciones mineras, ventilación y control de costos",
      "Protocolos de seguridad minera y mitigación de riesgos en tajo o socavón",
    ],
    oportunidadesEstudiando:
      "Prácticas preprofesionales en operaciones mineras, consultoras geotécnicas o seguridad industrial (con examen médico apto).",
    trabajoDependiente:
      "Empresas mineras, contratistas de operaciones, proveedores de maquinaria y organismos fiscalizadores.",
    trabajoIndependiente:
      "Consultoría en seguridad minera, voladura, geomecánica o supervisión de operaciones.",
  },
  C11: {
    demandaNivel: "Alta demanda estructural; formación larga (7 años + internado/SERUMS)",
    senialCorta2030: "Demanda estructural",
    alertaHonesta:
      "Son 7 años mínimos más internado, SERUMS y colegiatura (CMP). Exige preparación de admisión muy competitiva y compromiso sostenido.",
    oportunidadesEstudiando:
      "Ayudantías de laboratorio, rotaciones hospitalarias guiadas e internado médico en el último año.",
  },
  C12: {
    demandaNivel: "Demanda sostenida en hospitales, clínicas y salud comunitaria",
    senialCorta2030: "Demanda estructural",
    alertaHonesta:
      "Exige 5 años, internado clínico, SERUMS y colegiatura (CEP), además de turnos rotativos en hospital o posta.",
    oportunidadesEstudiando:
      "Prácticas clínicas supervisadas en hospitales, campañas de vacunación e internado sanitario.",
  },
  C13: {
    demandaNivel: "Crecimiento en salud mental, educación y gestión del talento",
    senialCorta2030: "Demanda estructural",
    alertaHonesta:
      "Alta oferta de egresados: especializarte (clínica, educativa u organizacional) y contar con colegiatura (CPsP) y ética profesional marca la diferencia.",
    competenciasClave: [
      "Escucha activa, empatía y manejo ético confidencial",
      "Evaluación psicométrica e interpretación responsable",
      "Redacción de informes y comunicación clara con familias",
      "Trabajo en equipos educativos, clínicos u organizacionales",
    ],
    proyectosTipicos: [
      "Evaluación vocacional, acompañamiento socioemocional y talleres escolares",
      "Clima laboral, selección de talento o intervención clínica supervisada",
    ],
    oportunidadesEstudiando:
      "Prácticas supervisadas en colegios, áreas de recursos humanos, ONGs o consultorios de psicología.",
    trabajoDependiente:
      "Colegios, universidades, empresas (RR. HH.), centros de salud mental comunitaria y ONGs.",
    trabajoIndependiente:
      "Consulta psicológica privada (tras colegiatura), talleres para familias y consultoría organizacional.",
  },
  C14: {
    demandaNivel: "Demanda sostenida en clínicas, consultorios y prevención dental",
    senialCorta2030: "Demanda estructural",
    alertaHonesta:
      "Considera desde el inicio el costo adicional de instrumental y materiales clínicos, además del internado y colegiatura (COP).",
    oportunidadesEstudiando:
      "Clínicas universitarias supervisadas, campañas de prevención escolar y asistencia en consultorios dentales.",
  },
  C15: {
    demandaNivel: "Creciente interés en nutrición clínica, deportiva y salud preventiva",
    senialCorta2030: "Demanda estructural",
    alertaHonesta:
      "Para destacar conviene elegir un nicho claro (clínico, deportivo o industria alimentaria) y mantener colegiatura (CNP) vigente.",
    oportunidadesEstudiando:
      "Prácticas en comedores institucionales, consulta nutricional supervisada o industria alimentaria.",
  },
  C22: {
    demandaNivel: "Competitiva; crece en contenido digital, audio/video y comunicación estratégica",
    senialCorta2030: "Competitiva · especializar",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Permite producción audiovisual, consultoría de comunicación, periodismo digital o creación de contenido.",
    },
    oportunidadesEstudiando:
      "Prácticas en medios digitales, agencias de comunicación, productoras audiovisuales o proyectos de portafolio.",
    trabajoDependiente:
      "Medios de comunicación, agencias creativas, áreas de comunicación corporativa, ONGs y sector público.",
    trabajoIndependiente:
      "Productora audiovisual propia, consultoría de marca/prensa o gestión de contenidos digitales.",
  },
  C23: {
    demandaNivel: "Demanda constante en colegios, institutos y diseño de materiales educativos",
    senialCorta2030: "Demanda docente constante",
    alertaHonesta:
      "Los ingresos iniciales en docencia básica suelen ser moderados; verifica opciones públicas (universidades e IESP S/ 0) y acceso a la Carrera Pública Magisterial.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Permite tutorías privadas, asesoría pedagógica, cursos digitales o creación de material didáctico.",
    },
    oportunidadesEstudiando:
      "Ayudantías de aula, tutorías escolares, diseño de recursos didácticos y prácticas pedagógicas.",
    trabajoDependiente:
      "Colegios públicos y privados, institutos, universidades, editoriales educativas y programas del Estado.",
    trabajoIndependiente:
      "Clases y asesorías personalizadas, creación de contenidos educativos y consultoría pedagógica.",
  },
  C24: {
    demandaNivel: "Demanda estable en programas sociales, salud comunitaria y bienestar laboral",
    senialCorta2030: "Demanda social estable",
    alertaHonesta:
      "Trabajo con alto contacto humano y casos complejos en campo; la remuneración inicial suele ser moderada y se potencia en sector público, minería o bienestar corporativo.",
    nivelIndependencia: {
      nivel: "Media",
      resumen: "Orientada principalmente a instituciones, aunque permite consultoría social o proyectos comunitarios.",
    },
    oportunidadesEstudiando:
      "Prácticas preprofesionales en municipalidades, programas sociales, hospitales o áreas de bienestar en empresas.",
    trabajoDependiente:
      "Municipalidades, ministerios, hospitales, ONGs, colegios y áreas de bienestar laboral corporativo.",
    trabajoIndependiente:
      "Consultoría en proyectos sociales, estudios socioeconómicos y mediación comunitaria.",
  },
  C25: {
    demandaNivel: "Demanda ligada a vivienda, urbanismo sostenible y supervisión de obra",
    senialCorta2030: "Fuerte con enfoque BIM",
    alertaHonesta:
      "Combina diseño creativo con cálculo técnico, normativa municipal y gastos continuos de maquetas/software; considera colegiatura (CAP).",
    oportunidadesEstudiando:
      "Prácticas en estudios de arquitectura, elaboración de planos CAD/BIM, modelado 3D y apoyo en obra.",
  },
  C35: {
    demandaNivel: "Alta actividad en restaurantes, pastelería y emprendimiento culinario",
    senialCorta2030: "Demanda en cocina y emprendimiento",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Gastronomía ofrece inserción práctica de 3 años en restaurantes, panaderías, pastelerías, catering y comedores institucionales.",
        fuente: "MTPE · Contexto sectorial",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Los pedidos y reservas simples se digitalizan, pero la técnica culinaria, control de inocuidad y experiencia gastronómica siguen siendo presenciales.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El emprendimiento culinario permite crecer con cocina propia o catering si se dominan costeo de recetas, mermas e higiene.",
        fuente: "OIT · Contexto sectorial",
      },
    ],
    alertaHonesta:
      "Exige inversión adicional en insumos y uniforme, además de horarios en fines de semana; dominar costos e higiene diferencia los negocios rentables.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen:
        "Muy orientada a emprendimiento gastronómico, pastelería artesanal, catering o dark kitchen propia.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen:
        "La cocina peruana abre pasantías y empleo presencial en restaurantes, hoteles y cruceros en el extranjero.",
    },
    competenciasClave: [
      "Técnica culinaria, higiene y control de inocuidad",
      "Costeo de recetas, mermas e inventarios",
      "Rapidez, precisión y trabajo bajo presión en cocina",
      "Creatividad gastronómica y presentación de platos",
    ],
    proyectosTipicos: [
      "Diseño de cartas rentables, estandarización de recetas y control de insumos",
      "Prototipos de pastelería, catering o negocio culinario propio",
    ],
    oportunidadesEstudiando:
      "Prácticas en cocinas, panaderías, pastelerías o producción de catering en fines de semana.",
    trabajoDependiente:
      "Restaurantes, cocinas industriales, cadenas de pastelería, catering y hoteles.",
    trabajoIndependiente:
      "Restaurante o dark kitchen propia, pastelería artesanal o servicio de catering.",
  },
  C40: {
    demandaNivel: "Demanda ligada a turismo regional, hotelería e idiomas",
    senialCorta2030: "Crecimiento en turismo",
    alertaHonesta:
      "Ingresos sujetos a temporada y turnos rotativos; dominar inglés y atención de experiencias eleva mucho las oportunidades formales.",
    oportunidadesEstudiando:
      "Prácticas en recepción hotelera, guiado local en temporada alta o agencias de viajes.",
  },
};

export function getCareerMarketContext(career: CareerCsvRow): CareerMarketContext {
  const areaBase = AREA_MARKET_MAP[career.area] ?? AREA_MARKET_MAP["Negocios"];
  const override = CAREER_MARKET_OVERRIDES[career.id];
  const base: CareerMarketContext = override
    ? { ...areaBase, ...override }
    : areaBase;
  if (career.tipo === "Programa técnico") {
    return {
      ...base,
      oportunidadesEstudiando: `${base.oportunidadesEstudiando} (Inserción práctica en 3 años si eliges un instituto licenciado).`,
    };
  }
  return base;
}
