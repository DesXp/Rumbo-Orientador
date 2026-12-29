"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  LayoutDashboard,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  Trash2,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { AudienceMode } from "@/components/LandingHero";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { MAX_CHAT_TURNS, useRumboChat } from "@/hooks/useRumboChat";
import { ChatLiveBoard } from "@/components/rumbo/ChatLiveBoard";
import { ChatMessageList } from "@/components/rumbo/ChatMessageList";
import { ChatPrivacyDialog } from "@/components/rumbo/ChatPrivacyDialog";
import { ChatStarterPrompts } from "@/components/rumbo/ChatStarterPrompts";

interface ChatWorkspaceViewProps {
  audience: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  catalogItems: CatalogExplorerItem[];
  initialCareerId?: string | null;
  onClearInitialCareer?: () => void;
  result: OrientarResponse | null;
  onNavigate: (mode: ViewMode) => void;
  onOpenCatalogCareer?: (careerId: string) => void;
  onGenerateRoutes?: (payload: OrientarInput) => void;
}

export function ChatWorkspaceView({
  audience,
  onAudienceChange,
  catalogItems,
  initialCareerId = null,
  onClearInitialCareer,
  result,
  onNavigate,
  onOpenCatalogCareer,
  onGenerateRoutes,
}: ChatWorkspaceViewProps) {
  const [mobileTab, setMobileTab] = useState<"chat" | "board">("chat");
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
    studentMemory,
    patchMemory,
    recordExploredCareer,
    scrollRef,
    greetingText,
    suggestedQuestions,
    sendQuestion,
  } = useRumboChat({ viewMode: "chat", audience, result });

  useEffect(() => {
    if (!initialCareerId) return;
    const found = catalogItems.find((i) => i.career.id === initialCareerId);
    if (found) {
      recordExploredCareer({
        id: found.career.id,
        nombre: found.career.nombre,
        area: found.career.area,
      });
      setInput(
        `Cuéntame sobre ${found.career.nombre}: qué hace en el día a día y qué caminos tiene en Perú.`
      );
      setShowSuggestions(false);
    }
    onClearInitialCareer?.();
  }, [
    catalogItems,
    initialCareerId,
    onClearInitialCareer,
    recordExploredCareer,
    setInput,
    setShowSuggestions,
  ]);

  const catalogCareers = catalogItems.map((i) => ({
    id: i.career.id,
    nombre: i.career.nombre,
    tipo: i.career.tipo,
    duracionAnios: i.career.duracion_anios,
    pensionMinSolesRef: i.career.pension_mensual_min_soles_ref,
    pensionMaxSolesRef: i.career.pension_mensual_max_soles_ref,
  }));

  const boardBadgeCount =
    studentMemory.interesesIds.length + studentMemory.carrerasExploradas.length;

  return (
    <div className="space-y-4">
      <h1 className="sr-only">
        Conversar con Rumbo y pizarra vocacional interactiva
      </h1>

      {/* Selector móvil unificado */}
      <div className="space-y-2 lg:hidden">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] px-3 py-2">
          <span className="text-xs font-bold text-[#4E5563]">Modo:</span>
          <div
            role="group"
            aria-label="Cambiar rol en móvil"
            className="inline-flex rounded-full border border-[#CBC2B3] bg-[#F6F3EC] p-0.5"
          >
            <button
              type="button"
              onClick={() => onAudienceChange("estudiante")}
              aria-pressed={audience === "estudiante"}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                audience === "estudiante"
                  ? "bg-[#0E1117] text-[#FDFBF7]"
                  : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              Estudiante
            </button>
            <button
              type="button"
              onClick={() => onAudienceChange("familia")}
              aria-pressed={audience === "familia"}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                audience === "familia"
                  ? "bg-[#157A4B] text-[#FDFBF7]"
                  : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              Familia
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Cambiar entre chat y pizarra vocacional"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "chat"}
            onClick={() => setMobileTab("chat")}
            className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
              mobileTab === "chat"
                ? "bg-[#0E1117] text-[#FDFBF7]"
                : "text-[#4E5563] hover:bg-[#EFEAE0]"
            }`}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Conversar</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "board"}
            onClick={() => setMobileTab("board")}
            className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
              mobileTab === "board"
                ? "bg-[#D94B1E] text-[#FDFBF7]"
                : "text-[#4E5563] hover:bg-[#EFEAE0]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>
              Tu pizarra{boardBadgeCount > 0 ? ` (${boardBadgeCount})` : ""}
            </span>
          </button>
        </div>
      </div>

      {/* Layout 2 columnas: Pizarra viva | Chat editorial unificado */}
      <div className="grid grid-cols-1 gap-5 lg:h-[calc(100dvh-132px)] lg:min-h-[560px] lg:max-h-[780px] lg:grid-cols-12">
        <div
          className={`min-h-0 lg:col-span-7 ${
            mobileTab === "board" ? "block" : "hidden lg:block"
          }`}
        >
          <ChatLiveBoard
            audience={audience}
            catalogItems={catalogItems}
            messages={messages}
            memory={studentMemory}
            loading={loading}
            onPatchMemory={(patch) => patchMemory(patch)}
            onAskQuestion={(prompt, careerId) => {
              setMobileTab("chat");
              void sendQuestion(prompt, careerId);
            }}
            onGenerateRoutes={onGenerateRoutes}
            onOpenCatalog={() => onNavigate("catalog")}
            onOpenFamilies={() => onNavigate("families")}
          />
        </div>

        <section
          aria-label="Conversación con Rumbo"
          className={`flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] lg:col-span-5 lg:min-h-0 ${
            mobileTab === "chat" ? "flex" : "hidden lg:flex"
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0E1117] px-4 py-2.5 text-[#FDFBF7]">
            <div className="flex items-center gap-2">
              <p className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#FDFBF7]">
                <span>Rumbo</span>
                <span
                  className="h-2 w-2 rounded-full bg-[#4ADE80]"
                  aria-hidden="true"
                />
              </p>
              <div
                role="group"
                aria-label="Cambiar rol del chat"
                className="hidden rounded-full border border-white/20 bg-white/8 p-0.5 lg:inline-flex"
              >
                <button
                  type="button"
                  onClick={() => onAudienceChange("estudiante")}
                  aria-pressed={audience === "estudiante"}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
                    audience === "estudiante"
                      ? "bg-[#FDFBF7] text-[#0E1117]"
                      : "text-[#D6D0C4] hover:bg-white/12"
                  }`}
                >
                  Estudiante
                </button>
                <button
                  type="button"
                  onClick={() => onAudienceChange("familia")}
                  aria-pressed={audience === "familia"}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
                    audience === "familia"
                      ? "bg-[#FDFBF7] text-[#0E1117]"
                      : "text-[#D6D0C4] hover:bg-white/12"
                  }`}
                >
                  Familia
                </button>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                aria-label="Borrar historial del chat"
                title="Borrar historial"
                onClick={() =>
                  window.dispatchEvent(new Event("rumbo:clear-chat"))
                }
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-[#FDFBF7] transition-colors hover:bg-white/18"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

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
                  onSelect={(question) => void sendQuestion(question)}
                />
              ) : undefined
            }
          />

          <div className="space-y-2 border-t border-[#E2DBD0] bg-[#EFEAE0]/70 px-4 py-3">
            {chatError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 rounded-xl border border-[#D94B1E]/35 bg-[#FFF1EB] px-3 py-2 text-xs font-semibold text-[#8F2A09]"
              >
                <span className="flex items-start gap-1.5">
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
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
              <label htmlFor="rumbo-workspace-input" className="sr-only">
                Pregúntale a Rumbo
              </label>
              <input
                id="rumbo-workspace-input"
                type="text"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading || turnCount >= MAX_CHAT_TURNS}
                placeholder={
                  turnCount >= MAX_CHAT_TURNS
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
                className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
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
                disabled={!input.trim() || loading || turnCount >= MAX_CHAT_TURNS}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0E1117] text-[#FDFBF7] transition-colors hover:bg-[#D94B1E] disabled:bg-[#E2DBD0] disabled:text-[#4E5563]"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 text-xs text-[#4E5563]">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="cursor-pointer font-semibold text-[#0E1117] underline decoration-[#CBC2B3] underline-offset-2 hover:text-[#B83B12]"
              >
                Sin cuenta · Privacidad
              </button>
              {!showSuggestions && (
                <button
                  type="button"
                  onClick={() => setShowSuggestions(true)}
                  className="cursor-pointer font-semibold text-[#0E1117] hover:underline"
                >
                  Ver ideas
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      <ChatPrivacyDialog
        open={privacyOpen}
        onOpenChange={setPrivacyOpen}
        hasMessages={messages.length > 0}
        onClearHistory={() =>
          window.dispatchEvent(new Event("rumbo:clear-chat"))
        }
      />
    </div>
  );
}
