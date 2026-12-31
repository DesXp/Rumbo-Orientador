"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { toast } from "sonner";
import type { OrientarResponse } from "@/lib/schemas";
import type { AudienceMode } from "@/components/LandingHero";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { sanitizePii } from "@/lib/security";
import { readLocalWithTtl, writeLocalWithTtl } from "@/lib/local-storage-ttl";
import {
  buildStudentMemorySummary,
  interestIdToLabel,
} from "@/lib/student-memory";
import { useGuidanceContext } from "@/hooks/useGuidanceContext";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useSpeechDictation } from "@/hooks/useSpeechDictation";
import {
  getProactiveGreeting,
  getSuggestedQuestions,
} from "@/components/rumbo/ChatStarterPrompts";
import type { ChatMessage } from "@/components/rumbo/ChatMessageList";

export const MAX_CHAT_TURNS = 15;
const CHAT_STORAGE_KEY = "rumbo_chat_local_v1";

function createChatSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }
  return `s${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-6)}`;
}

function sanitizeSavedMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  const validMotors = [
    "gemini",
    "openrouter",
    "determinista_csv",
    "circuit_breaker",
  ];
  return value
    .slice(-30)
    .filter((i): i is ChatMessage =>
      Boolean(
        i &&
          typeof i === "object" &&
          typeof (i as ChatMessage).id === "string" &&
          ((i as ChatMessage).role === "user" ||
            (i as ChatMessage).role === "agent") &&
          typeof (i as ChatMessage).text === "string"
      )
    )
    .map((i) => ({
      id: i.id.slice(0, 80),
      role: i.role,
      text: sanitizePii(i.text).sanitizedText,
      motor: validMotors.includes(i.motor ?? "") ? i.motor : undefined,
    }));
}

export function useRumboChatState(params: {
  viewMode: ViewMode;
  audience: AudienceMode;
  result: OrientarResponse | null;
}) {
  const { viewMode, audience, result } = params;
  const apiViewMode =
    viewMode === "chat" || viewMode === "families" ? "landing" : viewMode;
  const reduceMotion = useReducedMotion();

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [turnCount, setTurnCount] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestLiveAgentId, setLatestLiveAgentId] = useState<string | null>(null);
  const [chatReady, setChatReady] = useState(false);

  const { listening, toggleVoiceInput } = useSpeechDictation(setInput);
  const guidanceSnapshot = useGuidanceContext();
  const {
    memory: studentMemory,
    patchMemory,
    ingestChatText,
    recordExploredCareer,
    removeChip,
    clearMemory,
  } = useStudentMemory();

  const scrollRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string>("");

  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = createChatSessionId();
    }
    const saved = readLocalWithTtl<unknown>(CHAT_STORAGE_KEY);
    if (saved) {
      const restored = sanitizeSavedMessages(saved);
      setMessages(restored);
      setTurnCount(restored.filter((m) => m.role === "user").length);
      if (restored.length > 0) setShowSuggestions(false);
    }
    setChatReady(true);

    const clearChat = () => {
      sessionIdRef.current = createChatSessionId();
      setMessages([]);
      setTurnCount(0);
      setShowSuggestions(true);
      setChatError(null);
      clearMemory();
      try {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } catch {
        // El borrado del estado en memoria sigue funcionando.
      }
    };
    window.addEventListener("rumbo:clear-chat", clearChat);
    return () => window.removeEventListener("rumbo:clear-chat", clearChat);
  }, [clearMemory]);

  useEffect(() => {
    if (!chatReady) return;
    if (messages.length === 0) {
      try {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } catch {
        // Sin almacenamiento disponible.
      }
    } else {
      writeLocalWithTtl(CHAT_STORAGE_KEY, sanitizeSavedMessages(messages));
    }
  }, [chatReady, messages]);

  const greetingText = useMemo(
    () => getProactiveGreeting(apiViewMode, result, guidanceSnapshot, audience),
    [apiViewMode, result, guidanceSnapshot, audience]
  );

  const suggestedQuestions = useMemo(
    () =>
      getSuggestedQuestions(
        apiViewMode,
        Boolean(result),
        guidanceSnapshot,
        audience
      ),
    [apiViewMode, result, guidanceSnapshot, audience]
  );

  const sendQuestion = useCallback(
    async (text: string, focusCareerId?: string) => {
      const sanitized = sanitizePii(text.trim());
      const clean = sanitized.sanitizedText;
      if (!clean || loading || turnCount >= MAX_CHAT_TURNS) return;
      if (sanitized.piiDetected) {
        toast.info(
          "Quité datos personales evidentes antes de procesar tu consulta."
        );
      }

      const nextTurn = turnCount + 1;
      setTurnCount(nextTurn);
      setInput("");
      setChatError(null);
      setLatestLiveAgentId(null);
      setLoading(true);
      setShowSuggestions(false);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: clean,
      };
      setMessages((prev) => [...prev.slice(-29), userMsg]);

      const recentHistory = messages
        .slice(-5)
        .map((m) => ({
          role: m.role,
          text: sanitizePii(m.text).sanitizedText.slice(0, 300),
        }));

      const updatedMemory = ingestChatText(clean);
      const confirmedCiudad =
        updatedMemory.ciudad ??
        guidanceSnapshot?.ciudad ??
        result?.resumenPerfil.ciudad;
      const confirmedPresupuesto =
        updatedMemory.presupuestoMensual ??
        guidanceSnapshot?.presupuestoMensual ??
        result?.resumenPerfil.presupuestoMensual;
      const confirmedEjes =
        result?.resumenPerfil.ejesEtiquetas.slice(0, 4) ??
        Array.from(
          new Set([
            ...(guidanceSnapshot?.energyPoles ?? []),
            ...updatedMemory.interesesIds.map(interestIdToLabel),
          ])
        ).slice(0, 4);

      const startedAt = Date.now();
      try {
        const exploredIds = Array.from(
          new Set([
            ...(focusCareerId ? [focusCareerId] : []),
            ...updatedMemory.carrerasExploradas.map((c) => c.id),
          ])
        ).slice(0, 6);
        if (!sessionIdRef.current) {
          sessionIdRef.current = createChatSessionId();
        }
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: clean,
            sessionId: sessionIdRef.current,
            viewMode: apiViewMode,
            audience,
            guidanceContext: guidanceSnapshot?.summary ?? "",
            studentMemorySummary: buildStudentMemorySummary(updatedMemory),
            exploredCareerIds: exploredIds,
            careerIds: result ? result.rutas.map((r) => r.carreraId) : [],
            ...(confirmedCiudad ? { ciudad: confirmedCiudad } : {}),
            ...(confirmedPresupuesto !== undefined
              ? { presupuestoMensual: confirmedPresupuesto }
              : {}),
            turnCount: nextTurn,
            ejesEtiquetas: confirmedEjes,
            routeReasons: result
              ? result.rutas.map((r) => ({
                  id: r.carreraId,
                  reasons: r.trazabilidad.slice(0, 3),
                }))
              : [],
            history: recentHistory,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          const apiErr =
            typeof data.error === "string"
              ? data.error
              : "No pude procesar tu consulta. Intenta nuevamente.";
          setTurnCount((c) => Math.max(0, c - 1));
          setChatError(apiErr);
          toast.error(apiErr);
          return;
        }

        const replyText =
          typeof data.reply === "string"
            ? data.reply
            : "No pude procesar tu consulta. Intenta nuevamente.";

        const elapsed = Date.now() - startedAt;
        if (!reduceMotion && elapsed < 750) {
          await new Promise((resolve) =>
            window.setTimeout(resolve, 750 - elapsed)
          );
        }

        const agentId = `a-${Date.now() + 1}`;
        setLatestLiveAgentId(agentId);
        setMessages((prev) => [
          ...prev.slice(-29),
          {
            id: agentId,
            role: "agent",
            text: replyText,
            motor: data.motor,
            trace: data.trace,
          },
        ]);
      } catch {
        const connErr =
          "Hubo un problema momentáneo de conexión. Verifica tu red e inténtalo otra vez.";
        setTurnCount((c) => Math.max(0, c - 1));
        setChatError(connErr);
        toast.error(connErr);
        const errId = `err-${Date.now()}`;
        setLatestLiveAgentId(errId);
        setMessages((prev) => [
          ...prev.slice(-29),
          {
            id: errId,
            role: "agent",
            text: "Hubo un problema momentáneo de conexión. Puedes revisar tus rutas o el catálogo oficial en el panel principal.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [
      apiViewMode,
      audience,
      guidanceSnapshot,
      ingestChatText,
      loading,
      messages,
      reduceMotion,
      result,
      turnCount,
    ]
  );

  return {
    input,
    setInput,
    loading,
    chatError,
    setChatError,
    turnCount,
    showSuggestions,
    setShowSuggestions,
    listening,
    toggleVoiceInput,
    messages,
    latestLiveAgentId,
    guidanceSnapshot,
    studentMemory,
    patchMemory,
    recordExploredCareer,
    removeChip,
    scrollRef,
    greetingText,
    suggestedQuestions,
    sendQuestion,
  };
}

export type RumboChatApi = ReturnType<typeof useRumboChatState>;

/** Contexto único: el drawer lateral y la vista Conversar comparten la misma conversación. */
export const RumboChatContext = createContext<RumboChatApi | null>(null);

export function useRumboChat(_params?: {
  viewMode: ViewMode;
  audience: AudienceMode;
  result: OrientarResponse | null;
}): RumboChatApi {
  void _params;
  const ctx = useContext(RumboChatContext);
  if (!ctx) throw new Error("useRumboChat requiere <RumboChatProvider>.");
  return ctx;
}
