export const MAX_TURNS_PER_SESSION = 15;
export const MAX_SERVER_TURNS_PER_IP = 180;
export const SERVER_TURN_WINDOW_MS = 30 * 60_000;
export const MAX_TRACKER_ENTRIES = 2000;

interface TurnEntry {
  count: number;
  resetAt: number;
}

const sessionTurnTracker = new Map<string, TurnEntry>();
const ipTurnTracker = new Map<string, TurnEntry>();

function pruneTracker(tracker: Map<string, TurnEntry>, now: number) {
  for (const [k, item] of tracker.entries()) {
    if (now > item.resetAt) {
      tracker.delete(k);
    }
  }
  while (tracker.size >= MAX_TRACKER_ENTRIES) {
    const oldestKey = tracker.keys().next().value;
    if (!oldestKey) break;
    tracker.delete(oldestKey);
  }
}

function consumeEntry(tracker: Map<string, TurnEntry>, key: string): number {
  const now = Date.now();
  const entry = tracker.get(key);
  if (!entry || now > entry.resetAt) {
    if (entry) tracker.delete(key);
    if (tracker.size >= MAX_TRACKER_ENTRIES) {
      pruneTracker(tracker, now);
    }
    tracker.set(key, { count: 1, resetAt: now + SERVER_TURN_WINDOW_MS });
    return 1;
  }
  tracker.delete(key);
  entry.count += 1;
  tracker.set(key, entry);
  return entry.count;
}

export interface ChatTurnLimitResult {
  blocked: boolean;
  effectiveTurn: number;
  ipTurns: number;
  reason?: "session_limit" | "ip_window_limit";
}

/**
 * Controla el tope de 15 turnos por sesión cliente (sin bloquear aulas escolares
 * que comparten IP) junto con un tope holgado por IP (180 turnos / 30 min).
 */
export function consumeChatTurnLimits(params: {
  clientIp: string;
  sessionId?: string;
  clientTurnCount: number;
}): ChatTurnLimitResult {
  const ipTurns = consumeEntry(ipTurnTracker, params.clientIp);
  if (ipTurns > MAX_SERVER_TURNS_PER_IP) {
    return {
      blocked: true,
      effectiveTurn: params.clientTurnCount,
      ipTurns,
      reason: "ip_window_limit",
    };
  }

  const sessionKey = params.sessionId
    ? `${params.clientIp}:${params.sessionId}`
    : `${params.clientIp}:no-session`;
  const sessionTurns = consumeEntry(sessionTurnTracker, sessionKey);
  const effectiveTurn = Math.max(params.clientTurnCount, sessionTurns);
  if (effectiveTurn > MAX_TURNS_PER_SESSION) {
    return {
      blocked: true,
      effectiveTurn,
      ipTurns,
      reason: "session_limit",
    };
  }

  return { blocked: false, effectiveTurn, ipTurns };
}

export function resetChatTurnTrackersForTests() {
  sessionTurnTracker.clear();
  ipTurnTracker.clear();
}
