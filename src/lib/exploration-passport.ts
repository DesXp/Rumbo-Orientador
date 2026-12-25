import {
  readLocalWithTtl,
  writeLocalWithTtl,
} from "./local-storage-ttl";
import type { InterestShift, SimulationOutcome } from "./career-simulator";
import { CAREER_IDS, type CareerId, type RutaRecomendada } from "./schemas";
import { sanitizePii } from "./security";

export const EXPLORATION_PASSPORT_STORAGE_KEY = "rumbo_exploration_passport_v1";
export const SHARED_PC_TTL_MS = 24 * 60 * 60 * 1000;
export const PERSONAL_DEVICE_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type PassportMilestoneId =
  | "simulador"
  | "costos"
  | "familia"
  | "entrevista";

export type PassportStorageScope = "shared_24h" | "personal_14d";

export interface RoutePassportEntry {
  carreraId: CareerId;
  milestones: Record<PassportMilestoneId, boolean>;
  interestShift: InterestShift | null;
  reflection: string;
  interviewNotes: string[];
  updatedAt: number;
}

export interface ExplorationPassport {
  version: 1;
  routeSignature: string;
  storageScope: PassportStorageScope;
  routes: Record<string, RoutePassportEntry>;
  updatedAt: number;
}

export interface PassportProgressSummary {
  completedMilestones: number;
  totalMilestones: number;
  simulatedCount: number;
  reflectedCount: number;
  raisedCount: number;
  discardedCount: number;
  summaryLine: string;
}

const VALID_CAREER_ID_SET = new Set<string>(CAREER_IDS);
const MILESTONE_KEYS: readonly PassportMilestoneId[] = [
  "simulador",
  "costos",
  "familia",
  "entrevista",
];

export function getRouteSignature(rutas: RutaRecomendada[]): string {
  return rutas.map((r) => r.carreraId).join("_");
}

function createEmptyEntry(carreraId: CareerId): RoutePassportEntry {
  return {
    carreraId,
    milestones: {
      simulador: false,
      costos: false,
      familia: false,
      entrevista: false,
    },
    interestShift: null,
    reflection: "",
    interviewNotes: [],
    updatedAt: 0,
  };
}

export function createEmptyPassport(
  rutas: RutaRecomendada[],
  storageScope: PassportStorageScope = "shared_24h"
): ExplorationPassport {
  const routes: Record<string, RoutePassportEntry> = {};
  for (const r of rutas) {
    routes[r.carreraId] = createEmptyEntry(r.carreraId);
  }
  return {
    version: 1,
    routeSignature: getRouteSignature(rutas),
    storageScope,
    routes,
    updatedAt: Date.now(),
  };
}

function getEntryOrDefault(
  passport: ExplorationPassport,
  carreraId: CareerId
): RoutePassportEntry {
  return passport.routes[carreraId] ?? createEmptyEntry(carreraId);
}

export function togglePassportMilestone(
  passport: ExplorationPassport,
  carreraId: CareerId,
  milestone: PassportMilestoneId
): ExplorationPassport {
  const current = getEntryOrDefault(passport, carreraId);
  const now = Date.now();
  return {
    ...passport,
    updatedAt: now,
    routes: {
      ...passport.routes,
      [carreraId]: {
        ...current,
        milestones: {
          ...current.milestones,
          [milestone]: !current.milestones[milestone],
        },
        updatedAt: now,
      },
    },
  };
}

export function setPassportThermometer(
  passport: ExplorationPassport,
  carreraId: CareerId,
  interestShift: InterestShift | null,
  reflection: string
): ExplorationPassport {
  const current = getEntryOrDefault(passport, carreraId);
  const now = Date.now();
  const safeReflection = sanitizePii(reflection.trim()).sanitizedText.slice(0, 140);
  return {
    ...passport,
    updatedAt: now,
    routes: {
      ...passport.routes,
      [carreraId]: {
        ...current,
        interestShift,
        reflection: safeReflection,
        updatedAt: now,
      },
    },
  };
}

export function setPassportInterviewNotes(
  passport: ExplorationPassport,
  carreraId: CareerId,
  notes: string[]
): ExplorationPassport {
  const current = getEntryOrDefault(passport, carreraId);
  const now = Date.now();
  const cleanNotes = notes
    .slice(0, 3)
    .map((n) => sanitizePii(n.trim()).sanitizedText.slice(0, 160));
  const hasAnyNote = cleanNotes.some((n) => n.length > 0);
  return {
    ...passport,
    updatedAt: now,
    routes: {
      ...passport.routes,
      [carreraId]: {
        ...current,
        interviewNotes: cleanNotes,
        milestones: {
          ...current.milestones,
          entrevista: hasAnyNote ? true : current.milestones.entrevista,
        },
        updatedAt: now,
      },
    },
  };
}

export function recordSimulationInPassport(
  passport: ExplorationPassport,
  outcome: SimulationOutcome
): ExplorationPassport {
  if (!VALID_CAREER_ID_SET.has(outcome.carreraId)) return passport;
  const carreraId = outcome.carreraId as CareerId;
  const current = getEntryOrDefault(passport, carreraId);
  const safeReflection = outcome.reflection
    ? sanitizePii(outcome.reflection.trim()).sanitizedText.slice(0, 140)
    : current.reflection;
  const now = outcome.completedAt || Date.now();
  return {
    ...passport,
    updatedAt: now,
    routes: {
      ...passport.routes,
      [carreraId]: {
        ...current,
        milestones: {
          ...current.milestones,
          simulador: true,
        },
        interestShift: outcome.mood,
        reflection: safeReflection,
        updatedAt: now,
      },
    },
  };
}

export function setPassportStorageScope(
  passport: ExplorationPassport,
  storageScope: PassportStorageScope
): ExplorationPassport {
  return {
    ...passport,
    storageScope,
    updatedAt: Date.now(),
  };
}

export function summarizePassportProgress(
  passport: ExplorationPassport,
  rutas: RutaRecomendada[]
): PassportProgressSummary {
  let completedMilestones = 0;
  let simulatedCount = 0;
  let reflectedCount = 0;
  let raisedCount = 0;
  let discardedCount = 0;

  for (const r of rutas) {
    const entry = passport.routes[r.carreraId];
    if (!entry) continue;
    for (const key of MILESTONE_KEYS) {
      if (entry.milestones[key]) completedMilestones += 1;
    }
    if (entry.milestones.simulador) simulatedCount += 1;
    if (entry.interestShift) reflectedCount += 1;
    if (entry.interestShift === "subio") raisedCount += 1;
    if (entry.interestShift === "bajo") discardedCount += 1;
  }

  const totalMilestones = rutas.length * MILESTONE_KEYS.length;
  let summaryLine =
    "Aún no marcas hitos: prueba una tarde simulada de 3 minutos para empezar a descubrir qué te da energía.";
  if (discardedCount > 0 && raisedCount > 0) {
    summaryLine = `¡Buen avance! Confirmaste interés en ${raisedCount} ruta(s) y descartaste ${discardedCount} con evidencia real: descartar también es avanzar.`;
  } else if (discardedCount > 0) {
    summaryLine = `Descartar ${discardedCount} opción(es) con evidencia también es avanzar: te ahorra tiempo y te acerca a lo que sí encaja contigo.`;
  } else if (completedMilestones >= totalMilestones && totalMilestones > 0) {
    summaryLine =
      "Completaste los 4 hitos en tus 3 caminos. Estás listo para conversar en casa o llevar tu hoja a tutoría.";
  } else if (completedMilestones > 0) {
    summaryLine = `Llevas ${completedMilestones} de ${totalMilestones} pasos explorados. Cada prueba corta te da más claridad sin apuro.`;
  }

  return {
    completedMilestones,
    totalMilestones,
    simulatedCount,
    reflectedCount,
    raisedCount,
    discardedCount,
    summaryLine,
  };
}

export function getPassportTtlMs(scope: PassportStorageScope): number {
  return scope === "personal_14d" ? PERSONAL_DEVICE_TTL_MS : SHARED_PC_TTL_MS;
}

export function readExplorationPassport(
  rutas: RutaRecomendada[]
): ExplorationPassport {
  const sig = getRouteSignature(rutas);
  const stored = readLocalWithTtl<ExplorationPassport>(
    EXPLORATION_PASSPORT_STORAGE_KEY,
    { ttlMs: PERSONAL_DEVICE_TTL_MS }
  );
  if (!stored || stored.version !== 1 || stored.routeSignature !== sig) {
    return createEmptyPassport(rutas);
  }
  const scope: PassportStorageScope =
    stored.storageScope === "personal_14d" ? "personal_14d" : "shared_24h";
  const maxAge = getPassportTtlMs(scope);
  if (Date.now() - (stored.updatedAt || 0) > maxAge) {
    return createEmptyPassport(rutas);
  }
  return sanitizePassportObject(stored, rutas);
}

export function writeExplorationPassport(passport: ExplorationPassport): void {
  writeLocalWithTtl(EXPLORATION_PASSPORT_STORAGE_KEY, passport, Date.now());
}

function sanitizePassportObject(
  raw: Partial<ExplorationPassport>,
  rutas: RutaRecomendada[]
): ExplorationPassport {
  const scope: PassportStorageScope =
    raw.storageScope === "personal_14d" ? "personal_14d" : "shared_24h";
  const base = createEmptyPassport(rutas, scope);
  const rawRoutes =
    raw.routes && typeof raw.routes === "object" ? raw.routes : {};

  for (const r of rutas) {
    const candidate = rawRoutes[r.carreraId] as Partial<RoutePassportEntry> | undefined;
    if (!candidate || typeof candidate !== "object") continue;

    const rawMilestones = candidate.milestones ?? ({} as Partial<Record<PassportMilestoneId, boolean>>);
    const interestShift: InterestShift | null =
      candidate.interestShift === "subio" ||
      candidate.interestShift === "igual" ||
      candidate.interestShift === "bajo"
        ? candidate.interestShift
        : null;
    const reflection =
      typeof candidate.reflection === "string"
        ? sanitizePii(candidate.reflection.trim()).sanitizedText.slice(0, 140)
        : "";
    const interviewNotes = Array.isArray(candidate.interviewNotes)
      ? candidate.interviewNotes
          .filter((n): n is string => typeof n === "string")
          .slice(0, 3)
          .map((n) => sanitizePii(n.trim()).sanitizedText.slice(0, 160))
      : [];

    base.routes[r.carreraId] = {
      carreraId: r.carreraId,
      milestones: {
        simulador: rawMilestones.simulador === true,
        costos: rawMilestones.costos === true,
        familia: rawMilestones.familia === true,
        entrevista: rawMilestones.entrevista === true,
      },
      interestShift,
      reflection,
      interviewNotes,
      updatedAt:
        typeof candidate.updatedAt === "number" && Number.isFinite(candidate.updatedAt)
          ? candidate.updatedAt
          : 0,
    };
  }

  base.updatedAt =
    typeof raw.updatedAt === "number" && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : Date.now();
  return base;
}

export function serializePassportBackup(passport: ExplorationPassport): string {
  return JSON.stringify(
    {
      tipo: "rumbo_pasaporte_v1",
      exportadoEn: new Date().toISOString(),
      passport,
    },
    null,
    2
  );
}

export function parsePassportBackup(
  rawText: string,
  rutas: RutaRecomendada[]
): ExplorationPassport | null {
  try {
    if (!rawText || rawText.length > 64 * 1024) return null;
    const parsed = JSON.parse(rawText) as {
      tipo?: string;
      passport?: Partial<ExplorationPassport>;
    };
    if (
      !parsed ||
      typeof parsed !== "object" ||
      parsed.tipo !== "rumbo_pasaporte_v1" ||
      !parsed.passport ||
      parsed.passport.version !== 1
    ) {
      return null;
    }
    return sanitizePassportObject(parsed.passport, rutas);
  } catch {
    return null;
  }
}
