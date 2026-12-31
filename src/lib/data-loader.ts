import fs from "fs";
import path from "path";
import type {
  CareerCsvRow,
  CareerEnrichment,
  CareerId,
  DemoProfileCsvRow,
  MineduCourse,
  MineduGrade,
} from "./schemas";

interface EnrichmentFile {
  metadata: {
    version: string;
    notaSeparacion: string;
    fuentes: string[];
  };
  carreras: Record<CareerId, CareerEnrichment>;
}

const VALID_CAREER_ID = /^C(0[1-9]|[1-3][0-9]|40)$/;
const VALID_PROFILE_ID = /^P(0[1-9]|10)$/;
const VALID_CAREER_TYPES = new Set([
  "Programa técnico",
  "Carrera universitaria",
]);
const VALID_MINEDU_GRADES = new Set<MineduGrade>(["AD", "A", "B", "C"]);

let cachedCareers: CareerCsvRow[] | null = null;
let cachedProfiles: DemoProfileCsvRow[] | null = null;
let cachedEnrichment: EnrichmentFile | null = null;

function resolveDataPath(...segments: string[]): string {
  return path.join(process.cwd(), "data", ...segments);
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitSemi(value: string): string[] {
  return value
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseFiniteNumber(
  raw: string,
  field: string,
  lineNum: number,
  minValue = 0
): number {
  if (!raw || raw.trim() === "") {
    throw new Error(
      `CSV inválido (línea ${lineNum}): campo numérico "${field}" vacío.`
    );
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < minValue) {
    throw new Error(
      `CSV inválido (línea ${lineNum}): campo "${field}" tiene un valor inválido ("${raw}").`
    );
  }
  return value;
}

function parseMineduGrade(
  raw: string,
  course: MineduCourse,
  lineNum: number
): MineduGrade {
  if (!VALID_MINEDU_GRADES.has(raw as MineduGrade)) {
    throw new Error(
      `CSV de perfiles inválido (línea ${lineNum}): nota inválida "${raw}" en "${course}".`
    );
  }
  return raw as MineduGrade;
}

export function parseOfficialCareersCsv(raw: string): CareerCsvRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("CSV de carreras inválido: no contiene filas de datos.");
  }

  const rows: CareerCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const cols = parseCsvLine(lines[i]);
    if (cols.length !== 11) {
      throw new Error(
        `CSV de carreras inválido (línea ${lineNum}): se esperaban 11 columnas y se recibieron ${cols.length}.`
      );
    }

    const [
      id,
      nombre,
      tipo,
      area,
      duracionRaw,
      pensionMinRaw,
      pensionMaxRaw,
      requisitos,
      cursosRaw,
      interesesRaw,
      salidasRaw,
    ] = cols;

    if (!VALID_CAREER_ID.test(id)) {
      throw new Error(
        `CSV de carreras inválido (línea ${lineNum}): identificador de carrera inválido ("${id}").`
      );
    }
    if (!nombre || !area) {
      throw new Error(
        `CSV de carreras inválido (línea ${lineNum}): nombre o área vacíos.`
      );
    }
    if (!VALID_CAREER_TYPES.has(tipo)) {
      throw new Error(
        `CSV de carreras inválido (línea ${lineNum}): tipo no reconocido ("${tipo}").`
      );
    }

    const duracion_anios = parseFiniteNumber(
      duracionRaw,
      "duracion_anios",
      lineNum,
      1
    );
    const pension_mensual_min_soles_ref = parseFiniteNumber(
      pensionMinRaw,
      "pension_mensual_min_soles_ref",
      lineNum,
      0
    );
    const pension_mensual_max_soles_ref = parseFiniteNumber(
      pensionMaxRaw,
      "pension_mensual_max_soles_ref",
      lineNum,
      pension_mensual_min_soles_ref
    );

    rows.push({
      id: id as CareerId,
      nombre,
      tipo:
        tipo === "Programa técnico"
          ? "Programa técnico"
          : "Carrera universitaria",
      area,
      duracion_anios,
      pension_mensual_min_soles_ref,
      pension_mensual_max_soles_ref,
      requisitos,
      cursos_relacionados: splitSemi(cursosRaw),
      intereses_afines: splitSemi(interesesRaw),
      salidas_laborales: splitSemi(salidasRaw),
    });
  }

  return rows;
}

export function parseDemoProfilesCsv(raw: string): DemoProfileCsvRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error("CSV de perfiles inválido: no contiene filas de datos.");
  }

  const rows: DemoProfileCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const cols = parseCsvLine(lines[i]);
    if (cols.length !== 16) {
      throw new Error(
        `CSV de perfiles inválido (línea ${lineNum}): se esperaban 16 columnas y se recibieron ${cols.length}.`
      );
    }

    const id = cols[0];
    if (!VALID_PROFILE_ID.test(id)) {
      throw new Error(
        `CSV de perfiles inválido (línea ${lineNum}): identificador inválido ("${id}").`
      );
    }

    const edad = parseFiniteNumber(cols[1], "edad", lineNum, 10);
    const presupuesto_mensual_soles = parseFiniteNumber(
      cols[13],
      "presupuesto_mensual_soles",
      lineNum,
      0
    );

    const notas: Record<MineduCourse, MineduGrade> = {
      Matemática: parseMineduGrade(cols[6], "Matemática", lineNum),
      Comunicación: parseMineduGrade(cols[7], "Comunicación", lineNum),
      "Ciencia y Tecnología": parseMineduGrade(
        cols[8],
        "Ciencia y Tecnología",
        lineNum
      ),
      "Ciencias Sociales": parseMineduGrade(
        cols[9],
        "Ciencias Sociales",
        lineNum
      ),
      Inglés: parseMineduGrade(cols[10], "Inglés", lineNum),
      "Arte y Cultura": parseMineduGrade(cols[11], "Arte y Cultura", lineNum),
      "Educación para el Trabajo": parseMineduGrade(
        cols[12],
        "Educación para el Trabajo",
        lineNum
      ),
    };

    rows.push({
      id,
      edad,
      grado: cols[2],
      ciudad: cols[3],
      intereses: splitSemi(cols[4]),
      fortalezas: splitSemi(cols[5]),
      notas,
      presupuesto_mensual_soles,
      preferencia: cols[14],
      preocupacion: cols[15],
    });
  }

  return rows;
}

export function loadOfficialCareers(): CareerCsvRow[] {
  if (cachedCareers) return cachedCareers;

  const raw = fs.readFileSync(
    resolveDataPath("raw", "manantial-carreras.csv"),
    "utf-8"
  );
  cachedCareers = parseOfficialCareersCsv(raw);
  return cachedCareers;
}

export function loadOfficialCareerMap(): Map<CareerId, CareerCsvRow> {
  const map = new Map<CareerId, CareerCsvRow>();
  for (const row of loadOfficialCareers()) {
    map.set(row.id, row);
  }
  return map;
}

export function loadDemoProfiles(): DemoProfileCsvRow[] {
  if (cachedProfiles) return cachedProfiles;

  const raw = fs.readFileSync(
    resolveDataPath("raw", "manantial-perfiles.csv"),
    "utf-8"
  );
  cachedProfiles = parseDemoProfilesCsv(raw);
  return cachedProfiles;
}

export function loadCareerEnrichment(): EnrichmentFile {
  if (cachedEnrichment) return cachedEnrichment;

  const raw = fs.readFileSync(
    resolveDataPath("processed", "carreras-enriquecimiento.json"),
    "utf-8"
  );
  cachedEnrichment = JSON.parse(raw) as EnrichmentFile;
  return cachedEnrichment;
}
