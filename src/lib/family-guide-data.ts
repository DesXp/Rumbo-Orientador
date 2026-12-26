export type SchoolGradeId = "3ro" | "4to" | "5to";

export interface ParentChecklistItem {
  title: string;
  detail: string;
  linkLabel?: string;
  linkHref?: string;
}

export const PARENT_GRADE_CHECKLISTS: Record<
  SchoolGradeId,
  { label: string; summary: string; items: ParentChecklistItem[] }
> = {
  "3ro": {
    label: "3.º de secundaria",
    summary:
      "Buen momento para explorar sin presión y cuidar bases que luego abren becas.",
    items: [
      {
        title: "Cuidar el promedio anual desde ahora",
        detail:
          "Las notas de 3.º, 4.º y 5.º suman para acreditar tercio o quinto superior, requisito frecuente en Beca 18 y admisiones preferenciales.",
      },
      {
        title: "Acercar experiencias gratuitas variadas",
        detail:
          "Ferias escolares (EUREKA), museos abiertos, talleres cortos o voluntariados permiten probar intereses antes de elegir.",
        linkLabel: "CONCYTEC / Ciencia escolar",
        linkHref: "https://www.gob.pe/concytec",
      },
      {
        title: "Revisar el DNI del estudiante",
        detail:
          "Verificar que los datos estén correctos para evitar retrasos cuando necesite inscribirse a exámenes o concursos.",
      },
    ],
  },
  "4to": {
    label: "4.º de secundaria",
    summary:
      "Año clave para trámites que demoran meses (como SISFOH) y conocer todos los caminos.",
    items: [
      {
        title: "Consultar o tramitar la clasificación SISFOH",
        detail:
          "El trámite en la municipalidad (ULE) toma semanas o meses y es indispensable si planean postular a Beca 18 (PRONABEC).",
        linkLabel: "Consultar Mi Hogar (SISFOH)",
        linkHref: "https://focalizacion.sisfoh.gob.pe/",
      },
      {
        title: "Conocer las 4 rutas educativas en Perú",
        detail:
          "Comparar universidad, instituto técnico licenciado (3 años), escuela pedagógica (EESP) y formación técnica productiva antes de descartar opciones.",
      },
      {
        title: "Preguntar por modalidades de colegio nacional",
        detail:
          "Varias universidades públicas y programas estatales ofrecen tarifas diferenciadas o cuotas específicas según procedencia escolar.",
      },
    ],
  },
  "5to": {
    label: "5.º de secundaria",
    summary:
      "Año de cronogramas: validar licenciamiento, fechas de becas y presupuesto real en soles.",
    items: [
      {
        title: "Confirmar SISFOH vigente y requisitos de Beca 18",
        detail:
          "Revisar el cronograma oficial de PRONABEC y tener lista la constancia de notas / orden de mérito del colegio.",
        linkLabel: "Ver Beca 18 (PRONABEC)",
        linkHref: "https://www.pronabec.gob.pe/beca-18/",
      },
      {
        title: "Verificar licenciamiento antes de pagar matrícula",
        detail:
          "Comprobar que la universidad figure en TUNI.PE (SUNEDU) o que el instituto/escuela pedagógica esté licenciado por MINEDU.",
        linkLabel: "Verificar en TUNI.PE",
        linkHref: "https://www.tuni.pe/",
      },
      {
        title: "Planificar presupuesto completo (no solo pensión)",
        detail:
          "Incluir postulación, matrícula, pasajes, materiales y, si implica vivir en otra ciudad, manutención mensual de 12 meses.",
      },
    ],
  },
};

export interface PeruEducationPath {
  id: string;
  title: string;
  duration: string;
  degree: string;
  detail: string;
  verifyLabel: string;
  verifyHref: string;
}

export const PERU_EDUCATION_PATHS: readonly PeruEducationPath[] = [
  {
    id: "universitaria",
    title: "Universidad (Pública o Privada)",
    duration: "5 a 7 años",
    degree: "Bachiller y título profesional",
    detail:
      "Formación profunda con investigación y especialidad posterior. Las públicas no cobran pensión mensual (considera admisión y materiales).",
    verifyLabel: "TUNI.PE (SUNEDU)",
    verifyHref: "https://www.tuni.pe/",
  },
  {
    id: "tecnica",
    title: "Instituto o Escuela Técnica (IEST / EEST)",
    duration: "3 a 4 años",
    degree: "Profesional técnico (IEST) o bachiller técnico (EEST)",
    detail:
      "Enfoque práctico y entrada más rápida al trabajo formal. Si está licenciado por MINEDU, permite convalidar cursos luego.",
    verifyLabel: "Institutos licenciados MINEDU",
    verifyHref:
      "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
  },
  {
    id: "pedagogica",
    title: "Escuela de Educación Superior Pedagógica (EESP)",
    duration: "5 años",
    degree: "Bachiller y licenciado en Educación",
    detail:
      "Ruta especializada para formar docentes de inicial, primaria o secundaria con práctica en aula desde ciclos tempranos.",
    verifyLabel: "EESP licenciadas MINEDU",
    verifyHref:
      "https://www.minedu.gob.pe/superiorpedagogica/escuelas-licenciadas/",
  },
  {
    id: "artes-emprendimiento",
    title: "Formación artística, técnica corta y emprendimiento",
    duration: "Flexible",
    degree: "Especialización práctica o negocio propio",
    detail:
      "Universidades y escuelas de arte públicas (como la UNABAP, ex Bellas Artes / ENSABAP), CETPROs para oficios rápidos o asesoría estatal gratuita para formalizar un emprendimiento.",
    verifyLabel: "Tu Empresa (PRODUCE)",
    verifyHref: "https://www.gob.pe/tuempresa",
  },
] as const;
