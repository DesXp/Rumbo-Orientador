"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, ArrowUp, Loader2, MessageCircle, Mic, MicOff, X } from "lucide-react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import type { AudienceMode } from "@/components/LandingHero";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { useChatCareerAsk } from "@/hooks/useChatCareerAsk";
import { MAX_CHAT_TURNS, useRumboChat } from "@/hooks/useRumboChat";
import { ChatStarterPrompts } from "@/components/rumbo/ChatStarterPrompts";
import { ChatPrivacyDialog } from "@/components/rumbo/ChatPrivacyDialog";
import { ChatMessageList } from "@/components/rumbo/ChatMessageList";
import { ChatHeaderBar } from "@/components/rumbo/ChatHeaderBar";

interface RumboAgentRailProps {
  viewMode: ViewMode;
  audience?: AudienceMode;
  onAudienceChange?: (mode: AudienceMode) => void;
  result: OrientarResponse | null;
  isOpen: boolean;
  hidePrimaryCta?: boolean;
  catalogCareers?: {
    id: string;
    nombre: string;
    tipo?: "Carrera universitaria" | "Programa técnico";
    duracionAnios?: number;
    pensionMinSolesRef?: number;
    pensionMaxSolesRef?: number;
  }[];
  onOpenChange: (open: boolean) => void;
  onNavigate: (mode: ViewMode) => void;
  onOpenCatalogCareer?: (careerId: string) => void;
  onJumpToFamily: () => void;
  onGenerateRoutes?: (payload: OrientarInput) => void;
}

const MAX_TURNS = MAX_CHAT_TURNS;

export function RumboAgentRail({
  viewMode,
  audience = "estudiante",
  onAudienceChange,
  result,
  isOpen,
  hidePrimaryCta = false,
  catalogCareers = [],
  onOpenChange,
  onNavigate,
  onOpenCatalogCareer,
  onJumpToFamily,
}: RumboAgentRailProps) {
  const reduceMotion = useReducedMotion();
  const [pillVisible, setPillVisible] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const {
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
    recordExploredCareer,
    scrollRef,
    greetingText,
    suggestedQuestions,
    sendQuestion,
  } = useRumboChat({ viewMode, audience, result });

  useEffect(() => {
    if (reduceMotion) {
      setPillVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setPillVisible(true), 1200);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      document.getElementById("rumbo-agent-input")?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !privacyOpen) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, privacyOpen, onOpenChange]);

  useChatCareerAsk((prompt, detail) => {
    if (detail.careerId && detail.careerArea) {
      recordExploredCareer({ id: detail.careerId, nombre: detail.careerName, area: detail.careerArea });
    }
    onOpenChange(true);
    void sendQuestion(prompt, detail.careerId);
  });

  if (viewMode === "chat") return null;

  const primaryCta =
    viewMode === "results" && result
      ? { label: "Abrir Modo Familia", action: onJumpToFamily }
      : viewMode === "focus"
        ? { label: "Explorar 40 carreras", action: () => onNavigate("catalog") }
        : { label: "Iniciar exploración (4–5 min)", action: () => onNavigate("focus") };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="rumbo-chat-scrim"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              onClick={() => onOpenChange(false)}
              className="no-print fixed inset-0 z-40 bg-[#0E1117]/50 backdrop-blur-[2px]"
            />
            <motion.aside
              key="rumbo-chat-drawer"
              initial={reduceMotion ? false : { opacity: 0.7, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              aria-label="Agente Orientador IA Rumbo"
              className="no-print fixed inset-x-0 bottom-0 z-50 flex h-[84dvh] max-h-[700px] w-full flex-col overflow-hidden rounded-t-[24px] border-t border-[#CBC2B3] bg-[#F6F3EC] shadow-2xl md:inset-x-auto md:top-0 md:right-0 md:bottom-0 md:h-auto md:max-h-none md:max-w-[380px] md:rounded-none md:border-t-0 md:border-l xl:max-w-[370px]"
            >
              <div className="flex justify-center bg-[#0E1117] pt-2 pb-0.5 md:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-white/30" />
              </div>

              <ChatHeaderBar
                audience={audience}
                hasMessages={messages.length > 0}
                onAudienceChange={onAudienceChange}
                onExpandToWorkspace={() => {
                  onOpenChange(false);
                  onNavigate("chat");
                }}
                onClearChat={() => window.dispatchEvent(new Event("rumbo:clear-chat"))}
                onClose={() => onOpenChange(false)}
              />

              {viewMode === "focus" && guidanceSnapshot && (
                <div className="border-b border-[#E2DBD0] bg-[#EFEAE0] px-5 py-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0E1117]">
                    <span className="font-data">
                      Siguiendo: {guidanceSnapshot.step}/6 · {guidanceSnapshot.stepTitle}
                    </span>
                    {guidanceSnapshot.triaje === "bloqueo" && (
                      <span className="rounded-full bg-[#EAF7F0] px-2 py-0.5 text-xs font-bold text-[#0F5936]">
                        Modo Calma
                      </span>
                    )}
                  </div>
                  {guidanceSnapshot.energyPoles.length > 0 && (
                    <p className="mt-0.5 truncate text-xs text-[#4E5563]">
                      Te energiza: {guidanceSnapshot.energyPoles.join(" · ")}
                    </p>
                  )}
                </div>
              )}

              {!hidePrimaryCta && viewMode !== "focus" && (
                <div className="flex items-center justify-between gap-2 border-b border-[#E2DBD0] bg-[#EFEAE0] px-4 py-2 text-xs">
                  <span className="font-semibold text-[#14181F]">
                    ¿Quieres ver carreras en vivo?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onNavigate("chat");
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-[#0E1117] px-2.5 py-1 font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#D94B1E]"
                  >
                    <span>Abrir pizarra</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              )}

              <ChatMessageList
                scrollRef={scrollRef}
                greetingText={greetingText}
                messages={messages}
                loading={loading}
                latestLiveAgentId={latestLiveAgentId}
                catalogCareers={catalogCareers}
                onOpenCatalogCareer={onOpenCatalogCareer}
                starterSlot={
                  showSuggestions ? (
                    <ChatStarterPrompts
                      questions={suggestedQuestions}
                      onDismiss={() => setShowSuggestions(false)}
                      onSelect={(question) => {
                        void sendQuestion(question);
                        if (
                          viewMode === "results" &&
                          (question.toLowerCase().includes("papás") ||
                            question.toLowerCase().includes("familia"))
                        ) {
                          onJumpToFamily();
                        }
                      }}
                    />
                  ) : undefined
                }
              />

              <div className="space-y-2 border-t border-[#E2DBD0] bg-[#EFEAE0]/75 px-4 pt-2.5 pb-3 lg:px-5">
                {!hidePrimaryCta && (!showSuggestions || messages.length > 0) && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={primaryCta.action}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1 text-xs font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#0E1117] hover:text-[#FDFBF7]"
                    >
                      <span>{primaryCta.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {!showSuggestions && (
                      <button
                        type="button"
                        onClick={() => setShowSuggestions(true)}
                        className="cursor-pointer rounded-md px-2 py-0.5 text-xs font-semibold text-[#0E1117] hover:bg-[#FDFBF7]"
                      >
                        Ver ideas
                      </button>
                    )}
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#D94B1E]/35 bg-[#FFF1EB] px-3 py-2 text-xs font-semibold text-[#8F2A09]"
                  >
                    <span className="flex items-start gap-1.5">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{chatError}</span>
                    </span>
                    <button
                      type="button"
                      aria-label="Cerrar aviso de error"
                      onClick={() => setChatError(null)}
                      className="cursor-pointer rounded p-0.5 text-[#8F2A09] hover:bg-[#D94B1E]/10"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {listening && (
                  <div
                    role="status"
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#157A4B]/35 bg-[#EAF7F0] px-3 py-1.5 text-xs font-bold text-[#0F5936]"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Escuchando tu consulta...</span>
                    </span>
                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      className="cursor-pointer rounded-md px-2 py-0.5 text-xs font-extrabold text-[#0F5936] underline underline-offset-2"
                    >
                      Detener
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendQuestion(input);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 focus-within:border-[#0E1117] focus-within:ring-2 focus-within:ring-[#0E1117]/15"
                >
                  <label htmlFor="rumbo-agent-input" className="sr-only">
                    Pregúntale a Rumbo
                  </label>
                  <input
                    id="rumbo-agent-input"
                    type="text"
                    autoComplete="off"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={loading || turnCount >= MAX_TURNS}
                    placeholder={
                      turnCount >= MAX_TURNS
                        ? "Límite de consultas alcanzado"
                        : "Pregúntale a Rumbo..."
                    }
                    maxLength={240}
                    className="min-h-9 flex-1 bg-transparent text-sm text-[#14181F] placeholder:text-[#4E5563] focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    disabled={loading}
                    aria-label={listening ? "Detener dictado" : "Dictar por voz"}
                    className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                      listening
                        ? "bg-[#EAF7F0] text-[#0F5936]"
                        : "text-[#0E1117] hover:bg-[#EFEAE0]"
                    }`}
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="submit"
                    aria-label={loading ? "Enviando pregunta" : "Enviar pregunta"}
                    aria-busy={loading}
                    disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0E1117] text-[#FDFBF7] transition-colors hover:bg-[#D94B1E] disabled:bg-[#E2DBD0] disabled:text-[#4E5563]"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>

                <p className="text-center text-xs leading-snug text-[#4E5563]">
                  Sin cuenta ni datos personales ·{" "}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="cursor-pointer font-semibold text-[#0E1117] underline decoration-[#CBC2B3] underline-offset-2 transition-colors hover:text-[#B83B12]"
                  >
                    Privacidad y uso del chat
                  </button>
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <ChatPrivacyDialog
        open={privacyOpen}
        onOpenChange={setPrivacyOpen}
        hasMessages={messages.length > 0}
        onClearHistory={() => window.dispatchEvent(new Event("rumbo:clear-chat"))}
      />

      {/* FAB unificado Obsidian Ink + Terracotta Coral */}
      <AnimatePresence>
        {!isOpen && pillVisible && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, x: 48, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 36, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => onOpenChange(true)}
            aria-label="Abrir Agente IA Rumbo"
            title="Pregúntale a Rumbo"
            className="group no-print fixed right-4 bottom-4 z-40 flex h-12 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0E1117] px-3.5 text-xs font-bold text-[#FDFBF7] shadow-xl ring-2 ring-[#F6F3EC] transition-[background-color,transform] duration-150 hover:bg-[#1F2937] sm:right-5 sm:bottom-5"
          >
            <MessageCircle className="h-5 w-5 shrink-0 text-[#F28C63]" aria-hidden="true" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap pl-0 opacity-0 transition-[max-width,padding,opacity] duration-150 group-hover:max-w-[160px] group-hover:pl-2 group-hover:opacity-100 group-focus-visible:max-w-[160px] group-focus-visible:pl-2 group-focus-visible:opacity-100">
              Pregúntale a Rumbo
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
