import { cleanUiCopy } from "./career-ui-meta";
import { sanitizePii } from "./security";

export type InterestShift = "subio" | "igual" | "bajo";

export interface SimulatorOption {
  id: string;
  label: string;
  feedback: string;
  signal: "criterio" | "exploracion" | "riesgo";
}

export interface SimulatorStep {
  id: "arranque" | "criterio_ia";
  stepLabel: string;
  title: string;
  situation: string;
  options: SimulatorOption[];
}

export interface ThreeStepSimulation {
  badge: string;
  steps: [SimulatorStep, SimulatorStep];
  closingPrompt: {
    stepLabel: string;
    title: string;
    signalHint: string;
  };
}

export interface SimulationOutcome {
  carreraId: string;
  mood: InterestShift;
  reflection: string;
  choices: string[];
  completedAt: number;
}

interface AreaOpeningScene {
  badge: string;
  title: string;
  situation: string;
  options: SimulatorOption[];
}

function getAreaOpeningScene(area: string, careerName: string): AreaOpeningScene {
  const norm = `${area} ${careerName}`.toLowerCase();

  if (/(software|sistema|comput|redes|datos|tecnolog|web|ciber)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Tecnología",
      title: "Un celular básico cierra la app del colegio",
      situation:
        "Te piden revisar una herramienta escolar antes de la feria del viernes: en tu laptop funciona rápido, pero en el celular de un compañero se congela al abrir la lista.",
      options: [
        {
          id: "reproduce",
          label: "Anotar qué pasó paso a paso y probarlo en ese mismo celular",
          feedback:
            "Esa paciencia de detective es el pan diario del rubro: casi nunca arreglas algo a ciegas, sino reproduciendo la falla real.",
          signal: "criterio",
        },
        {
          id: "ask_users",
          label: "Preguntar a 2 compañeros qué botón tocaron antes del cierre",
          feedback:
            "Gran instinto práctico: escuchar a quien usa la app te ahorra horas tocando la parte equivocada.",
          signal: "exploracion",
        },
        {
          id: "ignore_low",
          label: "Sugerir que solo la abran en laptops nuevas",
          feedback:
            "Buen dato sobre ti: si te aburre optimizar para realidades reales (gama media/baja en Perú), quizá prefieras otro rol del área digital.",
          signal: "riesgo",
        },
      ],
    };
  }

  if (/(salud|medicin|enferm|psicolog|nutric|farmac|laborat)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Salud",
      title: "Una familia llega asustada con datos contradictorios",
      situation:
        "Es tu turno de apoyo inicial en un centro local. Una persona trae resultados de laboratorio y una captura de internet que le generó mucho miedo.",
      options: [
        {
          id: "calm_listen",
          label: "Escuchar primero su duda y explicar qué muestra cada dato sin tecnicismos",
          feedback:
            "En salud, la calma y la escucha son tan reales como la ciencia: muchas horas del día consisten en acompañar personas preocupadas.",
          signal: "criterio",
        },
        {
          id: "check_protocol",
          label: "Revisar los parámetros oficiales y confirmar si requiere segunda evaluación",
          feedback:
            "Muy buen reflejo clínico: verificar evidencia antes de tranquilizar o alarmar protege al paciente.",
          signal: "exploracion",
        },
        {
          id: "rush_jargon",
          label: "Leer rápido los términos técnicos y pasar al siguiente turno",
          feedback:
            "Pista valiosa: si prefieres resolver problemas sin tanta carga emocional ni trato continuo, podrías explorar roles de laboratorio o análisis.",
          signal: "riesgo",
        },
      ],
    };
  }

  if (/(derech|trabajo social|educac|comunic|periodism)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Sociedad y Comunicación",
      title: "Dos versiones distintas sobre un mismo conflicto",
      situation:
        "En una reunión escolar o vecinal se discute una regla justa. Hay un mensaje viral con la mitad de la historia y dos grupos que no se escuchan.",
      options: [
        {
          id: "both_sides",
          label: "Leer el documento completo y pedir la versión de ambos grupos",
          feedback:
            "Aquí se nota el núcleo real de estas carreras: paciencia para leer, contrastar fuentes y sostener el diálogo.",
          signal: "criterio",
        },
        {
          id: "simplify",
          label: "Resumir los puntos de acuerdo en 4 líneas simples para todos",
          feedback:
            "Traducir conflictos complejos a acuerdos comprensibles es una fortaleza humana muy valorada en campo.",
          signal: "exploracion",
        },
        {
          id: "viral_take",
          label: "Tomar postura rápido con la versión que tuvo más apoyo",
          feedback:
            "Señal útil para observar: si te incomoda verificar detalles y moderar desacuerdos, este ritmo podría desgastarte.",
          signal: "riesgo",
        },
      ],
    };
  }

  if (/(dise|arte|audiovis|arquitect|animac|publicid|m[uú]sic)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Creatividad y Diseño",
      title: "El cliente cambia la idea cuando ya ibas por el boceto 3",
      situation:
        "Un negocio de tu barrio te encargó su identidad visual. Después de ver tus primeros avances, te pide un giro más cercano al público local con el mismo presupuesto.",
      options: [
        {
          id: "iterate",
          label: "Preguntar qué sintió ajeno en el boceto y ajustar paleta y mensaje",
          feedback:
            "Diseñar en el mundo real es iterar con feedback: combinar estética propia con lo que realmente necesita el público.",
          signal: "criterio",
        },
        {
          id: "test_local",
          label: "Mostrar 2 variantes simples a clientes reales antes de terminar",
          feedback:
            "Gran hábito profesional: probar en pequeño te da argumentos reales cuando toca defender una propuesta.",
          signal: "exploracion",
        },
        {
          id: "refuse_feedback",
          label: "Defender tu primera idea sin escuchar el contexto del negocio",
          feedback:
            "Dato honesto para notar: si prefieres crear sin negociar cambios con clientes, conviene diferenciar arte personal de diseño comercial.",
          signal: "riesgo",
        },
      ],
    };
  }

  if (/(negoc|admin|contab|econom|finanz|market|comerc)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Negocios y Gestión",
      title: "Se vende más, pero queda menos dinero en caja",
      situation:
        "Una bodega o pequeño negocio familiar subió sus ventas este mes tras lanzar una promoción, pero al final del mes no alcanza para reponer mercadería.",
      options: [
        {
          id: "trace_costs",
          label: "Revisar factura por factura: precio, merma, pasaje y descuentos",
          feedback:
            "Exacto: gestionar negocios pide orden concreto en soles para detectar fugas silenciosas antes de decidir.",
          signal: "criterio",
        },
        {
          id: "small_pilot",
          label: "Pausar la promo en todo y probar solo en 2 productos por 7 días",
          feedback:
            "Buena intuición de gestión: experimentar en pequeño cuida la liquidez y genera datos confiables.",
          signal: "exploracion",
        },
        {
          id: "push_more",
          label: "Hacer una rebaja mayor para vender aún más rápido",
          feedback:
            "Pista importante: sin mirar márgenes reales, más ventas pueden agrandar la pérdida. Este oficio disfruta cuidar los números.",
          signal: "riesgo",
        },
      ],
    };
  }

  if (/(mecan|mecatron|electr|industri|automot|minas|civil|agro|construc)/i.test(norm)) {
    return {
      badge: "Tarde simulada · Ingeniería e Industria",
      title: "Una pieza falla en pleno avance y hay apuro",
      situation:
        "Durante una práctica en taller u obra, un equipo presenta una vibración rara y el grupo quiere seguir operando para terminar temprano.",
      options: [
        {
          id: "safety_stop",
          label: "Detener la prueba, revisar protocolo de seguridad e inspeccionar la causa",
          feedback:
            "En campo y planta, la seguridad y el diagnóstico metódico van siempre por delante del apuro.",
          signal: "criterio",
        },
        {
          id: "log_data",
          label: "Medir síntomas, anotar variables y pedir revisión al técnico con experiencia",
          feedback:
            "Excelente práctica de equipo: registrar mediciones reales evita improvisar reparaciones riesgosas.",
          signal: "exploracion",
        },
        {
          id: "keep_going",
          label: "Seguir operando y esperar que aguante hasta el final del turno",
          feedback:
            "Señal útil para notar: si no disfrutas revisar detalles físicos y normas de seguridad, el día a día técnico puede resultarte pesado.",
          signal: "riesgo",
        },
      ],
    };
  }

  return {
    badge: `Tarde simulada · ${area}`,
    title: "Un imprevisto cambia el plan del día",
    situation:
      `En una tarde típica de ${careerName}, un cliente o equipo cambia un requisito a último minuto y tienes que reorganizar prioridades con recursos limitados.`,
    options: [
      {
        id: "prioritize",
        label: "Confirmar qué es urgente hoy, ajustar el plan y avisar tiempos reales",
        feedback:
          "Saber ordenar prioridades bajo presión real es una de las habilidades más valoradas en este campo.",
        signal: "criterio",
      },
      {
        id: "coordinate",
        label: "Repartir tareas con el equipo y probar una solución mínima primero",
        feedback:
          "Buen instinto colaborativo: avanzar con una versión pequeña mantiene al equipo tranquilo y enfocado.",
        signal: "exploracion",
      },
      {
        id: "improvise",
        label: "Improvisar sin anotar acuerdos ni revisar el presupuesto",
        feedback:
          "Pista honesta: cuando las tareas dependen de coordinación y costos en soles, la falta de orden se siente rápido.",
        signal: "riesgo",
      },
    ],
  };
}

export function buildThreeStepSimulation(params: {
  careerName: string;
  area: string;
  pruebaCriterioIa?: string;
  senalDeAjuste?: string;
  habilidadHumana?: string;
  automatizaEjemplo?: string;
}): ThreeStepSimulation {
  const opening = getAreaOpeningScene(params.area, params.careerName);
  const humanSkill = params.habilidadHumana
    ? cleanUiCopy(params.habilidadHumana)
    : "tu criterio profesional";
  const aiNote = params.automatizaEjemplo
    ? ` (una IA suele acelerar: ${cleanUiCopy(params.automatizaEjemplo).toLowerCase()})`
    : "";

  const aiSituation = params.pruebaCriterioIa?.trim()
    ? cleanUiCopy(params.pruebaCriterioIa)
    : `En ${params.careerName}, una herramienta de IA entrega un borrador rápido${aiNote}, pero podría pasar por alto condiciones reales del lugar o del usuario.`;

  const aiStep: SimulatorStep = {
    id: "criterio_ia",
    stepLabel: "Escena 2 de 3 · El giro de la IA",
    title: "¿Dónde pones tu criterio humano?",
    situation: aiSituation,
    options: [
      {
        id: "audit_ia",
        label: "Auditar el borrador paso a paso y detectar qué dato real omitió la IA",
        feedback: `Exacto: en ${params.careerName}, ${humanSkill.toLowerCase()} marca la diferencia frente a usar respuestas automáticas sin revisar.`,
        signal: "criterio",
      },
      {
        id: "field_check",
        label: "Hacer una prueba corta con una persona o caso real antes de darlo por listo",
        feedback:
          "Gran enfoque práctico: validar en pequeño te revela tanto fallas de la IA como si disfrutas resolver este tipo de problema.",
        signal: "exploracion",
      },
      {
        id: "blind_accept",
        label: "Usar la respuesta automática tal cual para terminar rápido",
        feedback:
          "Buen aprendizaje: aceptar sin contrastar genera errores costosos. Justo por eso las personas con criterio siguen siendo clave.",
        signal: "riesgo",
      },
    ],
  };

  const openingStep: SimulatorStep = {
    id: "arranque",
    stepLabel: "Escena 1 de 3 · Arranca la tarde",
    title: opening.title,
    situation: opening.situation,
    options: opening.options,
  };

  const signalHint = params.senalDeAjuste?.trim()
    ? cleanUiCopy(params.senalDeAjuste)
    : `Fíjate si te dio curiosidad resolver los 2 problemas de ${params.careerName} o si preferirías otro tipo de rutina diaria.`;

  return {
    badge: opening.badge,
    steps: [openingStep, aiStep],
    closingPrompt: {
      stepLabel: "Escena 3 de 3 · Tu energía y cierre",
      title: "¿Cómo te sentiste tras esta tarde simulada?",
      signalHint,
    },
  };
}

export function sanitizeSimulationReflection(raw: string): string {
  const cleaned = sanitizePii(raw.trim()).sanitizedText;
  return cleaned.slice(0, 140);
}
