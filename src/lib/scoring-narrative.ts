import type {
  AlivioPreocupacion,
  ModoFamiliaPayload,
  RutaRecomendada,
} from "./schemas";
import { stripAccents } from "./security";
import type { NormalizedStudentProfile } from "./scoring-profile";

export function buildAlivioPreocupacion(
  student: NormalizedStudentProfile,
  rutas: RutaRecomendada[]
): AlivioPreocupacion {
  const preoc = stripAccents(student.preocupacion);
  const isRegional = !["lima", "por definir"].includes(
    stripAccents(student.ciudad)
  );

  if (
    preoc.includes("medicina") ||
    (student.senialVocacionPrestada && preoc.includes("presion"))
  ) {
    return {
      categoria: "presion_familiar",
      titulo: "Cómo conversar en casa cuando hay presión por una carrera",
      validacion:
        "Es muy común sentir culpa al diferir de lo que sueñan en casa; en Perú los padres suelen insistir por miedo a la inestabilidad laboral, no por falta de cariño.",
      datosVerificados:
        "Medicina Humana (C11) exige mínimo 7 años en el catálogo oficial más examen muy competitivo. En Perú la interrupción universitaria semestral llegó a 14.7% (MINEDU 2023-2) y el desajuste vocacional acelera el abandono en los primeros ciclos.",
      fuente: "MINEDU (RVM 095-2024) · OCDE (2026) · Catálogo oficial Manantial",
      accionConcreta:
        "Usa la Ficha Modo Familia de abajo para mostrar con datos tus fortalezas reales (por ejemplo, Comunicación/Ciencias Sociales) y proponer 2 entrevistas de 15 minutos con profesionales.",
    };
  }

  if (preoc.includes("arte") || preoc.includes("creativ")) {
    return {
      categoria: "prejuicio_arte",
      titulo: "Desmontando con datos el mito de que lo creativo no da trabajo",
      validacion:
        "Muchas familias temen que el arte sea solo un pasatiempo porque desconocen cómo el diseño, lo digital y la comunicación se integran hoy a casi todas las empresas.",
      datosVerificados:
        "En el mercado formal peruano, combinar creatividad con herramientas digitales (diseño web, UX, marketing digital o comunicación) amplía salidas en empresas y agencias; puedes contrastar ingresos formales reales por carrera en Mi Carrera (MTPE). Esta estrategia de 'aleación vocacional' reduce el riesgo frente a rutas puramente artísticas.",
      fuente: "MTPE Mi Carrera · Catálogo oficial Manantial",
      accionConcreta:
        "Presenta en casa el contraste entre una ruta creativa digital de 3 años (ej. Marketing Digital o Diseño Web) y una universitaria con portafolio demostrable.",
    };
  }

  if (
    preoc.includes("mudarse") ||
    preoc.includes("no haya la carrera") ||
    (isRegional && preoc.includes("ciudad"))
  ) {
    return {
      categoria: "mudanza_region",
      titulo:
        "Costos ocultos de migrar vs. estrategias inteligentes desde tu región",
      validacion:
        "Preocuparte por el costo de mudarte es una señal de madurez financiera: muchas veces la pensión es S/ 0 pero vivir fuera rompe el presupuesto familiar.",
      datosVerificados:
        "Entre 2012 y 2025, el 45.6% acumulado de becarios de Beca 18 migró de departamento (PRONABEC), y vivir fuera implica una manutención referencial estimada cercana a S/ 1,260/mes (varía según ciudad y año). Como las becas estatales integrales tienen cupos limitados frente a la demanda nacional (OCDE, 2026), conviene tener siempre un Plan A local viable.",
      fuente: "PRONABEC (Panorama 2012–2025) · OCDE (2026)",
      accionConcreta:
        "Verifica primero qué carreras de tus 3 rutas existen en universidades públicas o institutos licenciados MINEDU en tu ciudad (TUNI.PE) antes de comprometer gastos de mudanza.",
    };
  }

  if (
    preoc.includes("cara") ||
    preoc.includes("pagar") ||
    preoc.includes("pension")
  ) {
    const publicasCount = rutas.filter(
      (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
    ).length;
    return {
      categoria: "costos_pension",
      titulo: "Estudiar sin endeudarse: oferta pública S/ 0 y ruta escalonada",
      validacion:
        "En Perú el 61% del gasto en educación superior proviene de fuentes privadas, principalmente hogares (OCDE, 2026), así que cuidar el presupuesto familiar desde el inicio es clave para no abandonar.",
      datosVerificados: `33 de las 40 opciones del catálogo oficial incluyen oferta pública con pensión referencial S/ 0 (y ${publicasCount} de tus 3 rutas la tienen). Además, un programa técnico licenciado de 3 años permite generar ingresos antes y evaluar luego convalidación (Ley 30512).`,
      fuente: "OCDE (2026) · Catálogo oficial Manantial · Ley N.º 30512",
      accionConcreta:
        "Armar Plan A (admisión a pública S/ 0 con preparación gratuita + postulación a Beca 18/Permanencia) y Plan B (programa técnico público licenciado por MINEDU).",
    };
  }

  if (preoc.includes("letras")) {
    return {
      categoria: "rendimiento_letras",
      titulo: "Tus fortalezas prácticas y técnicas valen oro en el mercado peruano",
      validacion:
        "No necesitas destacar en cursos de letras o memorización teórica para construir una carrera formal, bien pagada y resistente a la automatización.",
      datosVerificados:
        "En empresas privadas formales de 20+ trabajadores en Perú (MTPE Mi Carrera / EDO 2025), varias especialidades técnicas prácticas —como Mecánica, Electricidad y Automatización— figuran entre las de mayor demanda proyectada y menor exposición a automatización por IA.",
      fuente: "MTPE Mi Carrera / EDO (2025) · OIT WP140 (2025)",
      accionConcreta:
        "Prioriza un instituto técnico licenciado por MINEDU con talleres reales y refuerza lectura técnica aplicada (manuales y diagramas), sin bloquearte por notas escolares generales.",
    };
  }

  if (preoc.includes("larga")) {
    return {
      categoria: "carrera_larga",
      titulo: "No tienes que comprometerte a 7 años desde el día 1",
      validacion:
        "A los 15–17 años pensar en proyectos de 6 o 7 años genera desgaste; es completamente válido preferir metas con resultados visibles en 3 años.",
      datosVerificados:
        "En América Latina los programas técnicos cortos (2–3 años) alcanzan mayor tasa de graduación (57%) que los pregrados universitarios (46%, Banco Mundial). Empezar en 3 años te da título, experiencia e ingresos antes de decidir si escalas a 5 años.",
      fuente: "Banco Mundial (2021) · Catálogo oficial Manantial",
      accionConcreta:
        "Compara en tus 3 rutas la línea de tiempo real: 3 años (técnica) vs. 5 años (universitaria) y prueba el micro-reto de 7 días antes de matricularte.",
    };
  }

  if (preoc.includes("elegir mal") || preoc.includes("perder dinero")) {
    return {
      categoria: "elegir_mal_dinero",
      titulo: "Cómo reducir al mínimo el riesgo de elegir mal",
      validacion:
        "Tener miedo a perder tiempo y dinero te protege de decidir por impulso. El error no es dudar, sino matricularse sin haber probado el día a día de la carrera.",
      datosVerificados:
        "En Perú ~6 de cada 10 jóvenes eligen sin información laboral suficiente (MTPE), y el 78% decide sin contrastar salidas reales (Banco Mundial/SENAJU). Probar tareas reales antes de pagar matrícula reduce drásticamente el riesgo de cambio temprano.",
      fuente: "MTPE (2025) · MineduLAB / J-PAL / Banco Mundial",
      accionConcreta:
        "Ejecuta esta semana los micro-retos gratuitos de 7 días de tus 2 rutas favoritas y firma en casa la Cláusula de Revisión Temprana sin culpa.",
    };
  }

  if (
    preoc.includes("todos ya decidieron") ||
    student.turno1Triaje === "bloqueo"
  ) {
    return {
      categoria: "indecision_pares",
      titulo:
        "No estás atrasado/a: casi 4 de cada 10 jóvenes sienten exactamente lo mismo",
      validacion:
        "En redes o en el salón parece que todos tienen su futuro resuelto, pero la mayoría solo repite las 10 carreras tradicionales que escucha desde niño.",
      datosVerificados:
        "Según la OCDE (PISA 2022 / 2025), el 39% de adolescentes de 15 años no tiene un plan vocacional claro, incluso después de haber llenado tests clásicos (64%). Estas 3 opciones no son una sentencia: son 3 hipótesis reversibles para explorar.",
      fuente:
        "OCDE PISA 2022 / The State of Global Teenage Career Preparation (2025)",
      accionConcreta:
        "Elige solo 1 micro-reto de 30 minutos a 3 horas esta semana para descubrir qué actividad te da energía real, sin compararte con tus compañeros.",
    };
  }

  return {
    categoria: "general",
    titulo: "Decidir con calma, datos oficiales y pruebas reales",
    validacion:
      "Elegir qué estudiar no es adivinar un destino fijo, sino comparar opciones concretas con información transparente sobre duración, costos y salidas.",
    datosVerificados:
      "Estudios en más de 2,000 colegios del Perú (MineduLAB / J-PAL / Banco Mundial) comprobaron que explorar datos realistas junto con la familia reduce la deserción desde el primer año.",
    fuente: "MineduLAB / J-PAL / Banco Mundial · OCDE (2026)",
    accionConcreta:
      "Revisa tus 3 rutas contrastadas, realiza 1 micro-reto gratuito esta semana y comparte la Ficha Modo Familia en casa.",
  };
}

export function buildModoFamilia(
  student: NormalizedStudentProfile,
  rutas: RutaRecomendada[],
  alivio: AlivioPreocupacion
): ModoFamiliaPayload {
  const isRegional = !["lima", "por definir"].includes(
    stripAccents(student.ciudad)
  );
  const ciudadTexto =
    stripAccents(student.ciudad) === "por definir"
      ? "tu ciudad (por definir)"
      : student.ciudad;
  const presupuestoLabel =
    student.presupuestoConfirmado && student.presupuestoMensual !== null
      ? `S/ ${student.presupuestoMensual}/mes`
      : "presupuesto por definir";
  const resumenRutas = rutas
    .map(
      (r) =>
        `• ${r.rol}: ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.tipo}, ${r.datosOficialesCsv.duracion_anios} años, pensión ref. S/ ${r.datosOficialesCsv.pension_mensual_min_soles_ref}–${r.datosOficialesCsv.pension_mensual_max_soles_ref}/mes)`
    )
    .join("\n");

  const resumenPadres =
    `Hola familia: este resumen busca facilitar una conversación serena y con datos oficiales sobre las opciones vocacionales en ${ciudadTexto}. ` +
    `Las áreas con mayor afinidad exploradas son ${rutas[0].datosOficialesCsv.area} y ${rutas[1].datosOficialesCsv.area}. ` +
    `Proponemos comparar 3 rutas reversibles —incluyendo al menos una alternativa técnica corta de 3 años— antes de comprometer matrícula.`;

  const alertaCostosOcultos = isRegional
    ? `Atención a costos ocultos desde ${student.ciudad}: además de la pensión (S/ 0 en públicas), migrar a otra ciudad implica manutención referencial estimada cercana a S/ 1,260/mes (varía según ciudad y año; revisa montos vigentes de PRONABEC) y preparación de admisión. Verifiquen primero oferta licenciada local en TUNI.PE y MINEDU.`
    : `Atención a costos ocultos: incluso con pensión S/ 0 en oferta pública, consideren preparación de admisión, movilidad, materiales/instrumental y tiempo real hasta titulación. Para institutos técnicos, verifiquen siempre que esté licenciado por MINEDU (al 1 de julio de 2026 el MINEDU registraba 51 institutos públicos licenciados de 246 totales, frente a 343 IEST públicos reportados en 2025).`;

  const dinamica15Min = [
    {
      paso: 1,
      titulo: "Minutos 1–5 · Separar miedos y metas (sin nombrar carreras)",
      instruccion:
        "Mamá/papá (o hermana/o mayor) anota 2 temores económicos y 2 deseos de bienestar. El/la joven anota 2 actividades que disfruta resolver y 2 dudas sobre la vida adulta.",
    },
    {
      paso: 2,
      titulo: "Minutos 6–10 · Comparar las 3 rutas con los números en la mesa",
      instruccion:
        "Revisen juntos duración (3 vs. 5–7 años), pensión oficial (destacando S/ 0) y salidas laborales. El foco no es ganar una discusión, sino ver qué opción equilibra vocación y viabilidad.",
    },
    {
      paso: 3,
      titulo:
        "Minutos 11–15 · Acordar el siguiente paso pequeño (sin matrícula aún)",
      instruccion:
        "Elijan 1 micro-reto gratuito de 7 días y 2 conocidos/contactos de la familia para hacer una llamada informativa de 15 minutos esta semana.",
    },
  ];

  const traductorObjeciones = [
    {
      fraseComun: "“Una carrera técnica es menos que la universidad.”",
      miedoProtector:
        "Miedo a que le falte estabilidad o reconocimiento en el futuro.",
      respuestaConDatos:
        "En Perú, las empresas privadas formales (20+ trabajadores) proyectan fuerte demanda de perfiles técnicos como Gestión, Mecánica, Marketing, Contabilidad y Sistemas (MTPE Mi Carrera / EDO 2025). En un instituto licenciado por MINEDU, en 3 años ya genera ingresos y puede convalidar créditos después si existe convenio vigente (Ley 30512).",
    },
    {
      fraseComun:
        "“Estudia algo seguro y tradicional aunque no te guste mucho.”",
      miedoProtector:
        "Deseo legítimo de proteger el esfuerzo económico del hogar.",
      respuestaConDatos:
        "Elegir sin afinidad dispara la interrupción temprana (14.7% semestral en Perú, MINEDU) y la sobrecualificación (52% de universitarios, OCDE). Alinear fortalezas reales + datos protege mejor la inversión familiar.",
    },
    {
      fraseComun: "“Del arte o lo creativo no se vive.”",
      miedoProtector:
        "Preocupación por la informalidad en profesiones artísticas tradicionales.",
      respuestaConDatos:
        "Hibridar creatividad con diseño web, marketing digital o comunicación amplía las salidas formales; contrasten ingresos y demanda oficial por carrera en Mi Carrera (MTPE).",
    },
  ];

  const clausulaRevision =
    "Acuerdo Familiar de Revisión Temprana sin Culpa: acordamos conversar abiertamente al finalizar el 1.er y 2.° ciclo (antes del 30% de avance). Evaluar y reajustar a tiempo con datos no es fracaso ni ingratitud; cuida el bienestar y la economía de la familia.";

  const preguntasEntrevista = [
    "¿Cómo es un martes típico en tu trabajo real, sin filtros?",
    "¿Qué parte de tu profesión es la más difícil o frustrante que nadie cuenta antes de estudiar?",
    "¿Cuánto tiempo te tomó conseguir tu primer empleo formal y qué pesó más (título, prácticas o portafolio)?",
    "¿Qué herramienta digital o de IA está cambiando hoy tu trabajo y qué habilidad humana sigue siendo clave?",
    "Si tuvieras 16 años hoy en Perú, ¿estudiarías lo mismo o harías un camino diferente?",
  ];

  const mensajeWhatsapp =
    `*Resumen Vocacional — Modo Familia (Datos Oficiales)*\n` +
    `Ciudad: ${student.ciudad} | Presupuesto ref.: ${presupuestoLabel}\n\n` +
    `*3 Rutas Reversibles para conversar en casa:*\n${resumenRutas}\n\n` +
    `*Dato clave:* ${alivio.datosVerificados}\n\n` +
    `*Propuesta de 15 min:* Hagamos 2 llamadas cortas a conocidos de estos rubros y revisemos juntos si la institución está licenciada (SUNEDU/MINEDU).`;

  return {
    resumenPadres,
    alertaCostosOcultos,
    dinamica15Min,
    traductorObjeciones,
    clausulaRevision,
    preguntasEntrevista,
    mensajeWhatsapp,
  };
}
