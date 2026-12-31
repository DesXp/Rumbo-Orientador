export const LOCAL_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas
export const CAREER_LIST_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días (solo IDs públicos de carreras, sin PII)

export interface LocalTtlEnvelope<T> {
  savedAt: number;
  data: T;
}

export function isExpiredTimestamp(
  savedAt: number,
  now = Date.now(),
  ttlMs = LOCAL_SESSION_TTL_MS
): boolean {
  if (!Number.isFinite(savedAt) || savedAt <= 0) return true;
  return now - savedAt > ttlMs;
}

export function readLocalWithTtl<T>(
  key: string,
  options?: { now?: number; ttlMs?: number }
): T | null {
  if (typeof window === "undefined") return null;
  const now = options?.now ?? Date.now();
  const ttlMs = options?.ttlMs ?? LOCAL_SESSION_TTL_MS;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalTtlEnvelope<T>>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.savedAt !== "number" ||
      !("data" in parsed) ||
      isExpiredTimestamp(parsed.savedAt, now, ttlMs)
    ) {
      window.localStorage.removeItem(key);
      return null;
    }
    return parsed.data as T;
  } catch {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignorar errores de almacenamiento
    }
    return null;
  }
}

export function writeLocalWithTtl<T>(
  key: string,
  data: T,
  now = Date.now()
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: LocalTtlEnvelope<T> = { savedAt: now, data };
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Modo privado estricto o cuota llena
  }
}

export function clearAllRumboLocalData(legacySessionKey?: string): void {
  if (typeof window === "undefined") return;
  try {
    const localKeys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith("rumbo_")) {
        localKeys.push(key);
      }
    }
    for (const key of localKeys) {
      window.localStorage.removeItem(key);
    }

    const sessionKeys: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const key = window.sessionStorage.key(i);
      if (key && key.startsWith("rumbo_")) {
        sessionKeys.push(key);
      }
    }
    for (const key of sessionKeys) {
      window.sessionStorage.removeItem(key);
    }
    if (legacySessionKey) {
      window.sessionStorage.removeItem(legacySessionKey);
    }
  } catch {
    // Sin acción requerida
  }
}
