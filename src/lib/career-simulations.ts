export interface SimulationOption {
  label: string;
  trait: "analitico" | "practico" | "personas" | "creativo";
  feedback: string;
}

export interface SimulationStep {
  prompt: string;
  options: SimulationOption[];
}

export interface CareerSimulation {
  id: string;
  title: string;
  areaLabel: string;
  intro: string;
  steps: [SimulationStep, SimulationStep, SimulationStep];
  outcomes: Record<
    SimulationOption["trait"],
    {
      skillTitle: string;
      summary: string;
      careerIds: [string, string];
    }
  >;
}

export const CAREER_SIMULATIONS: readonly CareerSimulation[] = [
  {
    id: "tech-clinica",
    title: "Se cayó el sistema de citas en una clínica",
    areaLabel: "Tecnología y datos",
    intro:
      "Son las 8:30 a. m. en una clínica local: hay 40 pacientes esperando y la pantalla de citas dejó de cargar.",
    steps: [
      {
        prompt: "1. ¿Qué haces en los primeros 5 minutos?",
        options: [
          {
            label: "Revisar los registros de error y la base de datos para ubicar la causa exacta",
            trait: "analitico",
            feedback: "Vas directo a la evidencia técnica antes de tocar a ciegas.",
          },
          {
            label: "Probar el router, cableado y servidor local para levantar el servicio rápido",
            trait: "practico",
            feedback: "Priorizas restablecer la operación concreta cuanto antes.",
          },
          {
            label: "Explicar a recepción un plan temporal para que no se acumule tensión",
            trait: "personas",
            feedback: "Cuidas a las personas mientras se resuelve el problema.",
          },
        ],
      },
      {
        prompt: "2. Descubres que una actualización nocturna rompió el acceso. ¿Cómo sigues?",
        options: [
          {
            label: "Revertir a la versión anterior y documentar qué falló en el código",
            trait: "analitico",
            feedback: "Aseguras estabilidad y aprendizaje técnico del equipo.",
          },
          {
            label: "Configurar un respaldo automático en la nube para que no vuelva a pasar",
            trait: "practico",
            feedback: "Piensas en infraestructura resiliente de largo plazo.",
          },
          {
            label: "Rediseñar la pantalla para que muestre avisos claros si pierde conexión",
            trait: "creativo",
            feedback: "Combinas tecnología con una mejor experiencia de uso.",
          },
        ],
      },
      {
        prompt: "3. Al cerrar el día, ¿qué parte te dejó con más energía?",
        options: [
          {
            label: "Descifrar el patrón del error usando lógica y datos",
            trait: "analitico",
            feedback: "Disfrutas investigar problemas complejos.",
          },
          {
            label: "Hacer que toda la red vuelva a correr sin fallas",
            trait: "practico",
            feedback: "Te motiva ver sistemas funcionando en la vida real.",
          },
          {
            label: "Imaginar una app más clara y fácil para pacientes y enfermeros",
            trait: "creativo",
            feedback: "Conectas diseño visual con código útil.",
          },
        ],
      },
    ],
    outcomes: {
      analitico: {
        skillTitle: "Diagnóstico lógico y análisis de sistemas",
        summary:
          "Te energiza investigar causas raíz, estructurar datos y resolver problemas complejos con precisión.",
        careerIds: ["C01", "C02"],
      },
      practico: {
        skillTitle: "Resolución técnica rápida e infraestructura",
        summary:
          "Prefieres meter mano a redes, software y soluciones concretas que funcionen desde el día uno.",
        careerIds: ["C27", "C28"],
      },
      creativo: {
        skillTitle: "Diseño de productos digitales claros",
        summary:
          "Combinas sensibilidad visual con tecnología para hacer herramientas simples y útiles.",
        careerIds: ["C30", "C03"],
      },
      personas: {
        skillTitle: "Puente entre tecnología y personas",
        summary:
          "Sabes traducir problemas técnicos en calma, coordinación y soluciones centradas en usuarios.",
        careerIds: ["C01", "C29"],
      },
    },
  },
  {
    id: "salud-campana",
    title: "Jornada de salud en un colegio de tu ciudad",
    areaLabel: "Salud y bienestar",
    intro:
      "Participas en una campaña escolar de prevención: varios estudiantes llegan nerviosos y con dudas sobre alimentación y estrés.",
    steps: [
      {
        prompt: "1. ¿En qué estación te gustaría colaborar primero?",
        options: [
          {
            label: "Tomar signos vitales y explicar paso a paso cada revisión con calma",
            trait: "practico",
            feedback: "Te mueves bien en atención directa y procedimientos claros.",
          },
          {
            label: "Escuchar a quienes llegan tensos antes de exámenes y dar herramientas prácticas",
            trait: "personas",
            feedback: "Tienes foco en escucha activa y bienestar emocional.",
          },
          {
            label: "Analizar los resultados de anemia y hábitos para proponer un plan de mejora",
            trait: "analitico",
            feedback: "Usas evidencia para prevenir problemas de fondo.",
          },
        ],
      },
      {
        prompt: "2. Un estudiante se marea en la fila. ¿Cuál es tu impulso natural?",
        options: [
          {
            label: "Aplicar protocolo de primeros auxilios, sentarlo y avisar al responsable clínico",
            trait: "practico",
            feedback: "Mantienes serenidad y acción ordenada en momentos clave.",
          },
          {
            label: "Acompañarlo verbalmente y tranquilizar a sus amigos y docentes alrededor",
            trait: "personas",
            feedback: "Regulas el ambiente emocional sin perder empatía.",
          },
          {
            label: "Registrar qué desayunó y qué factores se repiten en los casos del día",
            trait: "analitico",
            feedback: "Buscas causas prevenibles con criterio científico.",
          },
        ],
      },
      {
        prompt: "3. Al terminar la jornada, ¿qué te dio mayor satisfacción?",
        options: [
          {
            label: "Ver a alguien aliviado gracias a tu cuidado directo",
            trait: "practico",
            feedback: "Valoras el impacto humano inmediato y tangible.",
          },
          {
            label: "Que una persona se haya sentido escuchada sin juicios",
            trait: "personas",
            feedback: "Tu fuerte está en el acompañamiento cercano.",
          },
          {
            label: "Armar una guía visual sencilla de nutrición para compartir en casa",
            trait: "creativo",
            feedback: "Traduciste ciencia en hábitos claros para familias.",
          },
        ],
      },
    ],
    outcomes: {
      practico: {
        skillTitle: "Cuidado clínico cercano y acción serena",
        summary:
          "Te motiva el contacto directo, seguir protocolos claros y ver mejoras reales en las personas.",
        careerIds: ["C12", "C34"],
      },
      personas: {
        skillTitle: "Escucha activa y acompañamiento humano",
        summary:
          "Detectas emociones con facilidad y ayudas a ordenar pensamientos en momentos de presión.",
        careerIds: ["C13", "C24"],
      },
      analitico: {
        skillTitle: "Prevención basada en ciencia y diagnóstico",
        summary:
          "Disfrutas investigar causas biológicas o nutricionales y diseñar planes respaldados por datos.",
        careerIds: ["C11", "C15"],
      },
      creativo: {
        skillTitle: "Educación en salud clara y cercana",
        summary:
          "Sabes comunicar hábitos saludables de forma visual y práctica para toda la comunidad.",
        careerIds: ["C15", "C12"],
      },
    },
  },
  {
    id: "negocios-marca",
    title: "Lanzar un emprendimiento escolar en 15 días",
    areaLabel: "Negocios y diseño",
    intro:
      "Un grupo de amigos quiere vender mochilas recicladas hechas en su región, pero aún no saben el precio ni cómo darse a conocer.",
    steps: [
      {
        prompt: "1. ¿Qué tarea agarras primero sin dudarlo?",
        options: [
          {
            label: "Calcular costos de tela, confección y margen para fijar un precio realista",
            trait: "analitico",
            feedback: "Proteges que el proyecto sea sostenible en soles.",
          },
          {
            label: "Crear el nombre, fotos y videos cortos que muestren la historia detrás",
            trait: "creativo",
            feedback: "Das identidad y atractivo visual a la propuesta.",
          },
          {
            label: "Hablar con posibles clientes y coordinar proveedores y entregas",
            trait: "personas",
            feedback: "Mueves el proyecto conectando personas y acuerdos.",
          },
        ],
      },
      {
        prompt: "2. En la primera semana venden menos de lo esperado. ¿Qué propones?",
        options: [
          {
            label: "Revisar números de visitas vs. ventas para detectar dónde se frena la compra",
            trait: "analitico",
            feedback: "Tomas decisiones con métricas, no por corazonada.",
          },
          {
            label: "Probar un nuevo formato visual y mostrar el producto en uso real",
            trait: "creativo",
            feedback: "Iteras el mensaje hasta conectar con el público.",
          },
          {
            label: "Ajustar el proceso de producción y envío para entregar más rápido",
            trait: "practico",
            feedback: "Optimizas la operación concreta del negocio.",
          },
        ],
      },
      {
        prompt: "3. Si el negocio crece, ¿en qué rol te ves disfrutando más?",
        options: [
          {
            label: "Finanzas, costos o estrategia de crecimiento",
            trait: "analitico",
            feedback: "Te atrae la estructura numérica detrás de una empresa.",
          },
          {
            label: "Dirección creativa, marca y contenido digital",
            trait: "creativo",
            feedback: "Te energiza construir marcas memorables.",
          },
          {
            label: "Negociación, alianzas o llevar el producto a otros mercados",
            trait: "personas",
            feedback: "Te motiva abrir puertas y liderar equipos.",
          },
        ],
      },
    ],
    outcomes: {
      analitico: {
        skillTitle: "Criterio financiero y análisis de mercado",
        summary:
          "Ves claro los números, márgenes y decisiones estratégicas que hacen crecer un proyecto.",
        careerIds: ["C18", "C17"],
      },
      creativo: {
        skillTitle: "Identidad visual y comunicación de marca",
        summary:
          "Sabes transformar una idea en historias, diseño y campañas que captan atención real.",
        careerIds: ["C39", "C26"],
      },
      personas: {
        skillTitle: "Gestión comercial y liderazgo de proyectos",
        summary:
          "Conectas clientes, equipos y oportunidades para convertir ideas en ventas reales.",
        careerIds: ["C16", "C20"],
      },
      practico: {
        skillTitle: "Operaciones y logística eficiente",
        summary:
          "Te gusta que los procesos, tiempos y entregas funcionen como reloj.",
        careerIds: ["C38", "C36"],
      },
    },
  },
  {
    id: "ingenieria-ciudad",
    title: "Mejorar energía y agua en un barrio de tu región",
    areaLabel: "Ingeniería y ambiente",
    intro:
      "Un centro comunitario sufre cortes de luz y desperdicio de agua. Tienen presupuesto limitado para proponer una solución real.",
    steps: [
      {
        prompt: "1. ¿Desde qué ángulo empiezas a mirar el problema?",
        options: [
          {
            label: "Medir consumo diario y analizar qué causa las pérdidas principales",
            trait: "analitico",
            feedback: "Empiezas con mediciones para no gastar en vano.",
          },
          {
            label: "Revisar tableros, tuberías y evaluar un prototipo con sensores o paneles",
            trait: "practico",
            feedback: "Te enfocas en soluciones técnicas tangibles.",
          },
          {
            label: "Rediseñar el espacio para aprovechar luz natural y captar agua de lluvia",
            trait: "creativo",
            feedback: "Integras diseño espacial con sostenibilidad.",
          },
        ],
      },
      {
        prompt: "2. Hay que presentar el proyecto a los vecinos y a la municipalidad.",
        options: [
          {
            label: "Armar una maqueta o plano claro para que todos visualicen el cambio",
            trait: "creativo",
            feedback: "Haces comprensibles ideas técnicas a través del diseño.",
          },
          {
            label: "Mostrar el ahorro estimado en soles y el impacto ambiental por año",
            trait: "analitico",
            feedback: "Respaldas la propuesta con impacto medible.",
          },
          {
            label: "Organizar el cronograma de obra y mantenimiento con técnicos locales",
            trait: "practico",
            feedback: "Aseguras que el proyecto sea ejecutable de verdad.",
          },
        ],
      },
      {
        prompt: "3. ¿Qué te entusiasmaría más ver terminado?",
        options: [
          {
            label: "Un sistema eléctrico o automatizado funcionando sin fallas",
            trait: "practico",
            feedback: "Te apasiona la ingeniería aplicada y los equipos reales.",
          },
          {
            label: "Un ecosistema local más limpio y mejor gestionado",
            trait: "analitico",
            feedback: "Buscas impacto ambiental con rigor científico.",
          },
          {
            label: "Un espacio comunitario cómodo, útil y bien diseñado",
            trait: "creativo",
            feedback: "Unes estética, estructura y vida cotidiana.",
          },
        ],
      },
    ],
    outcomes: {
      practico: {
        skillTitle: "Electrónica, energía y soluciones en campo",
        summary:
          "Disfrutas diseñar, instalar y poner en marcha sistemas técnicos que resuelven problemas concretos.",
        careerIds: ["C31", "C33"],
      },
      analitico: {
        skillTitle: "Gestión ambiental e ingeniería sostenible",
        summary:
          "Combinas ciencia, medición y planificación para cuidar recursos y territorios.",
        careerIds: ["C09", "C06"],
      },
      creativo: {
        skillTitle: "Diseño de espacios e infraestructura",
        summary:
          "Imaginas entornos funcionales y duraderos pensando en quienes los habitan.",
        careerIds: ["C25", "C07"],
      },
      personas: {
        skillTitle: "Coordinación de proyectos comunitarios",
        summary:
          "Logras alinear técnica, presupuesto y diálogo real con la comunidad.",
        careerIds: ["C07", "C09"],
      },
    },
  },
];

export function resolveSimulationOutcome(
  sim: CareerSimulation,
  chosenTraits: SimulationOption["trait"][]
) {
  const counts: Record<SimulationOption["trait"], number> = {
    analitico: 0,
    practico: 0,
    personas: 0,
    creativo: 0,
  };
  for (const t of chosenTraits) {
    counts[t] = (counts[t] ?? 0) + 1;
  }
  const winner = (Object.entries(counts) as [SimulationOption["trait"], number][])
    .sort((a, b) => b[1] - a[1])[0][0];
  return sim.outcomes[winner];
}
