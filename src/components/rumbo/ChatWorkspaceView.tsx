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

      {/* Selector móvil: Chat | Tu pizarra + cambio rápido Estudiante / Familia */}
      <div className="space-y-2 lg:hidden">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3 py-2">
          <span className="text-xs font-bold text-[#475569]">Modo:</span>
          <div
            role="group"
            aria-label="Cambiar rol en móvil"
            className="inline-flex rounded-full border border-[#CBD5E1] bg-[#F8FAFC] p-0.5"
          >
            <button
              type="button"
              onClick={() => onAudienceChange("estudiante")}
              aria-pressed={audience === "estudiante"}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                audience === "estudiante"
                  ? "bg-[#0F5E59] text-white"
                  : "text-[#475569] hover:text-[#0B1B3A]"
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
                  ? "bg-[#0B1B3A] text-white"
                  : "text-[#475569] hover:text-[#0B1B3A]"
              }`}
            >
              Familia
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Cambiar entre chat y pizarra vocacional"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "chat"}
            onClick={() => setMobileTab("chat")}
            className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
              mobileTab === "chat"
                ? "bg-[#0F5E59] text-white"
                : "text-[#475569] hover:bg-[#F8FAFC]"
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
                ? "bg-[#0B1B3A] text-white"
                : "text-[#475569] hover:bg-[#F8FAFC]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>
              Tu pizarra{boardBadgeCount > 0 ? ` (${boardBadgeCount})` : ""}
            </span>
          </button>
        </div>
      </div>

      {/* Layout 2 columnas en escritorio: Izquierda Pizarra viva | Derecha Chat limpio */}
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
          className={`flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#B7E4DC] bg-[#F2F9F7] shadow-sm lg:col-span-5 lg:min-h-0 ${
            mobileTab === "chat" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Cabecera limpia de 1 sola línea */}
          <div className="flex items-center justify-between gap-2 border-b border-[#0D4F4B] bg-[#0F5E59] px-4 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                <span>Rumbo</span>
                <span
                  className="h-2 w-2 rounded-full bg-[#4ADE80]"
                  aria-hidden="true"
                />
              </p>
              <div
                role="group"
                aria-label="Cambiar rol del chat"
                className="inline-flex rounded-full border border-white/25 bg-white/10 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => onAudienceChange("estudiante")}
                  aria-pressed={audience === "estudiante"}
                  className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
                    audience === "estudiante"
                      ? "bg-white text-[#0F5E59]"
                      : "text-[#CCFBF1] hover:bg-white/15"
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
                      ? "bg-white text-[#0F5E59]"
                      : "text-[#CCFBF1] hover:bg-white/15"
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
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Conversación pura (sin barras de memoria ni tarjetas fijas encima) */}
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

          {/* Input limpio */}
          <div className="space-y-2 border-t border-[#CBEAE4] bg-[#E8F6F3] px-4 py-3">
            {chatError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 rounded-xl border border-[#F25C1F]/35 bg-[#FFF4EE] px-3 py-2 text-xs font-semibold text-[#B83B0B]"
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
                  className="cursor-pointer rounded p-0.5 text-[#B83B0B] hover:bg-[#F25C1F]/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {listening && (
              <div
                role="status"
                className="flex items-center justify-between gap-2 rounded-xl border border-[#0F766E]/40 bg-[#CCFBF1] px-3 py-1.5 text-xs font-bold text-[#0F5E59]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Escuchando tu consulta...</span>
                </span>
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className="cursor-pointer rounded-md px-2 py-0.5 text-xs font-extrabold text-[#0F5E59] underline underline-offset-2"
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
              className="flex items-center gap-1.5 rounded-xl border border-[#99E2D8] bg-white px-3 py-1.5 shadow-xs focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-[#0F766E]/20"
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
                className="min-h-9 flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-[#475569] focus:outline-none disabled:opacity-60"
              />
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={loading}
                aria-label={listening ? "Detener dictado" : "Dictar por voz"}
                className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                  listening
                    ? "bg-[#CCFBF1] text-[#0F5E59]"
                    : "text-[#0F766E] hover:bg-[#E6F5F2] hover:text-[#115E59]"
                }`}
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="submit"
                aria-label={loading ? "Enviando pregunta" : "Enviar pregunta"}
                aria-busy={loading}
                disabled={!input.trim() || loading || turnCount >= MAX_CHAT_TURNS}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0F766E] text-white transition-colors hover:bg-[#115E59] disabled:bg-[#E2E8F0] disabled:text-[#475569]"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
              <button
                type="button"
                onClick={() => setPrivacyOpen(true)}
                className="cursor-pointer font-semibold text-[#0F5E59] underline decoration-[#99E2D8] underline-offset-2 hover:text-[#115E59]"
              >
                Sin cuenta · Privacidad
              </button>
              {!showSuggestions && (
                <button
                  type="button"
                  onClick={() => setShowSuggestions(true)}
                  className="cursor-pointer font-semibold text-[#0F5E59] hover:underline"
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
