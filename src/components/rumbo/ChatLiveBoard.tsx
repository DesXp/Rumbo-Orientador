"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Compass,
  ExternalLink,
  Gamepad2,
  Lightbulb,
  SlidersHorizontal,
} from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { ChatMessage } from "@/components/rumbo/ChatMessageList";
import { ChatFamilyBoard } from "@/components/rumbo/ChatFamilyBoard";
import { ChatSimulationPanel } from "@/components/rumbo/ChatSimulationPanel";
import { ChatBoardCareersSection } from "@/components/rumbo/ChatBoardCareersSection";
import {
  buildChatQuickRouteSummary,
  formatMissingFieldsGuide,
  QUICK_INTEREST_OPTIONS,
} from "@/lib/chat-quick-route";
import {
  findMatchingCuriosityTopic,
  getEntityScopeLabel,
} from "@/lib/curiosity-topics";
import {
  DEFAULT_EVIDENCE_FILTERS,
  filterEvidenceCareers,
  normalizeEvidenceText,
  type EvidenceInterestId,
} from "@/lib/evidence-explorer";
import { OrientarInputSchema, type OrientarInput } from "@/lib/schemas";
import { PERU_CITIES_KNOWN, type StudentMemory } from "@/lib/student-memory";

interface ChatLiveBoardProps {
  audience: AudienceMode;
  catalogItems: CatalogExplorerItem[];
  messages: ChatMessage[];
  memory: StudentMemory;
  loading: boolean;
  onPatchMemory: (patch: {
    ciudad?: string;
    presupuestoMensual?: number;
    interesesIds?: EvidenceInterestId[];
  }) => void;
  onAskQuestion: (prompt: string, careerId?: string) => void;
  onGenerateRoutes?: (payload: OrientarInput) => void;
  onOpenCatalog: () => void;
  onOpenFamilies: () => void;
}

const BUDGET_PRESETS = [
  { value: 0, label: "Pública sin pensión" },
  { value: 400, label: "Hasta S/ 400" },
  { value: 800, label: "Hasta S/ 800" },
  { value: 1500, label: "S/ 1,500+" },
] as const;

const STARTER_CARDS: ReadonlyArray<{
  id: EvidenceInterestId;
  title: string;
  desc: string;
  prompt: string;
}> = [
  {
    id: "technology",
    title: "Tecnología y datos",
    desc: "Software, análisis de datos, redes o ciberseguridad.",
    prompt:
      "Me llaman la atención la tecnología y los datos. ¿Qué carreras técnicas y universitarias existen en Perú?",
  },
  {
    id: "health_science",
    title: "Salud y bienestar",
    desc: "Cuidado de personas, clínica, psicología o laboratorio.",
    prompt:
      "Me interesa el área de salud y ayudar a las personas. ¿Qué opciones puedo explorar?",
  },
  {
    id: "creative_expression",
    title: "Diseño y creatividad",
    desc: "Diseño gráfico, web, arquitectura o comunicación digital.",
    prompt:
      "Me gusta diseñar y crear cosas visuales. ¿Qué carreras combinan creatividad con salida laboral?",
  },
  {
    id: "influence",
    title: "Negocios y gestión",
    desc: "Administración, marketing, finanzas o emprendimiento.",
    prompt:
      "Me interesan los negocios y organizar proyectos. ¿Cómo se comparan las opciones técnicas y universitarias?",
  },
];

export function ChatLiveBoard({
  audience,
  catalogItems,
  messages,
  memory,
  loading,
  onPatchMemory,
  onAskQuestion,
  onGenerateRoutes,
  onOpenCatalog,
  onOpenFamilies,
}: ChatLiveBoardProps) {
  const [boardTab, setBoardTab] = useState<"board" | "sim">("board");
  const [showContextControls, setShowContextControls] = useState(false);
  const [missingGuide, setMissingGuide] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const userMessages = useMemo(
    () => messages.filter((m) => m.role === "user").map((m) => m.text),
    [messages]
  );

  const quickSummary = useMemo(
    () => buildChatQuickRouteSummary(userMessages, memory),
    [memory, userMessages]
  );

  const activeCuriosityTopic = useMemo(() => {
    const recentUser = userMessages.slice(-3).join(" ");
    return recentUser ? findMatchingCuriosityTopic(recentUser) : null;
  }, [userMessages]);

  const liveCareers = useMemo(() => {
    const joinedChat = normalizeEvidenceText(
      messages.slice(-8).map((m) => m.text).join(" ")
    );
    const mentioned: CatalogExplorerItem[] = [];
    const seen = new Set<string>();

    for (const item of catalogItems) {
      const normName = normalizeEvidenceText(item.career.nombre);
      if (normName.length >= 5 && joinedChat.includes(normName)) {
        mentioned.push(item);
        seen.add(item.career.id);
      }
    }
    for (const exp of memory.carrerasExploradas) {
      if (seen.has(exp.id)) continue;
      const found = catalogItems.find((i) => i.career.id === exp.id);
      if (found) {
        mentioned.push(found);
        seen.add(found.career.id);
      }
    }
    if (activeCuriosityTopic) {
      for (const cid of activeCuriosityTopic.careerIds) {
        if (mentioned.length >= 4) break;
        if (seen.has(cid)) continue;
        const found = catalogItems.find((i) => i.career.id === cid);
        if (found) {
          mentioned.push(found);
          seen.add(cid);
        }
      }
    }

    const activeInterest = memory.interesesIds[0] ?? null;
    const activeSkill = memory.fortalezasIds[0] ?? null;
    if (activeInterest || activeSkill || memory.presupuestoMensual !== undefined) {
      const filtered = filterEvidenceCareers(catalogItems, {
        ...DEFAULT_EVIDENCE_FILTERS,
        interestId: activeInterest,
        skillId: activeSkill,
        costMode:
          memory.presupuestoMensual === 0
            ? "publica"
            : memory.presupuestoMensual !== undefined &&
                memory.presupuestoMensual <= 800
              ? "accesible"
              : "todas",
      });
      for (const match of filtered) {
        if (mentioned.length >= 4) break;
        if (!seen.has(match.item.career.id)) {
          mentioned.push(match.item);
          seen.add(match.item.career.id);
        }
      }
    }

    return mentioned.slice(0, 4);
  }, [activeCuriosityTopic, catalogItems, memory, messages]);

  const comparePair = useMemo(
    () =>
      compareIds
        .map((id) => catalogItems.find((i) => i.career.id === id))
        .filter((i): i is CatalogExplorerItem => Boolean(i))
        .slice(0, 2),
    [catalogItems, compareIds]
  );

  if (audience === "familia") {
    return (
      <ChatFamilyBoard
        liveCareers={liveCareers}
        loading={loading}
        onAskQuestion={(q) => onAskQuestion(q)}
        onOpenFamilies={onOpenFamilies}
      />
    );
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  function toggleInterest(id: EvidenceInterestId) {
    const exists = memory.interesesIds.includes(id);
    const next = exists
      ? memory.interesesIds.filter((x) => x !== id)
      : [...memory.interesesIds, id].slice(-3);
    onPatchMemory({ interesesIds: next });
    setMissingGuide(null);
  }

  function handleBuildRoutes() {
    if (!onGenerateRoutes) return;
    if (!quickSummary || quickSummary.missingFields.length > 0) {
      setShowContextControls(true);
      setMissingGuide(
        quickSummary
          ? formatMissingFieldsGuide(quickSummary.missingFields)
          : "Elige al menos 1 interés, tu ciudad y presupuesto aproximado para armar tus 3 rutas."
      );
      return;
    }
    const parsed = OrientarInputSchema.safeParse(quickSummary.payload);
    if (!parsed.success) {
      setShowContextControls(true);
      setMissingGuide("Confirma interés, ciudad y presupuesto para generar tus 3 rutas.");
      return;
    }
    setMissingGuide(null);
    onGenerateRoutes(parsed.data);
  }

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-0.5">
      <div
        role="tablist"
        aria-label="Herramientas interactivas de la pizarra"
        className="inline-flex w-fit flex-wrap gap-1 rounded-xl border border-[#CBD5E1] bg-white p-1 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={boardTab === "board"}
          onClick={() => setBoardTab("board")}
          className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
            boardTab === "board"
              ? "bg-[#0B1B3A] text-white"
              : "text-[#475569] hover:text-[#0B1B3A]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Pizarra viva</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={boardTab === "sim"}
          onClick={() => setBoardTab("sim")}
          className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-colors ${
            boardTab === "sim"
              ? "bg-[#0F766E] text-white"
              : "text-[#475569] hover:text-[#0F766E]"
          }`}
        >
          <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Probar 1 situación real</span>
        </button>
      </div>

      {boardTab === "sim" ? (
        <ChatSimulationPanel
          catalogItems={catalogItems}
          loading={loading}
          onShareInChat={(prompt, cid) => {
            setBoardTab("board");
            onAskQuestion(prompt, cid);
          }}
        />
      ) : (
        <>
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1B3A]">
                  Tu pizarra en vivo
                </h2>
                <p className="text-xs text-[#475569]">
                  Se actualiza con tu charla. Ajusta intereses o compara 2 opciones aquí.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-expanded={showContextControls}
                  onClick={() => setShowContextControls((prev) => !prev)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-white"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{showContextControls ? "Ocultar" : "Ciudad y presupuesto"}</span>
                </button>
                {onGenerateRoutes && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleBuildRoutes}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F25C1F] px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#D94A12] disabled:opacity-50"
                  >
                    <span>Armar 3 rutas</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_INTEREST_OPTIONS.map((opt) => {
                const active = memory.interesesIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(opt.id)}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold transition-colors ${
                      active
                        ? "border-[#0F766E] bg-[#0F766E] text-white"
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0F766E] hover:text-[#0F5E59]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {missingGuide && (
              <div
                role="status"
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#D97706]/35 bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <span>{missingGuide}</span>
              </div>
            )}

            {showContextControls && (
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="board-city-select" className="block text-xs font-bold text-[#0B1B3A]">
                    Ciudad / región
                  </label>
                  <select
                    id="board-city-select"
                    value={memory.ciudad ?? ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        onPatchMemory({ ciudad: e.target.value });
                        setMissingGuide(null);
                      }
                    }}
                    className="mt-1 min-h-9 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
                  >
                    <option value="">Elegir ciudad…</option>
                    {PERU_CITIES_KNOWN.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0B1B3A]">Presupuesto mensual aprox.</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {BUDGET_PRESETS.map((preset) => {
                      const active = memory.presupuestoMensual === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            onPatchMemory({ presupuestoMensual: preset.value });
                            setMissingGuide(null);
                          }}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                            active
                              ? "border-[#16A34A] bg-[#16A34A] text-white"
                              : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          {activeCuriosityTopic && (
            <section className="rounded-2xl border border-[#0F766E]/30 bg-[#EDF8F5] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5E59]">
                    Tema detectado en tu charla
                  </p>
                  <h3 className="text-sm font-extrabold text-[#0B1B3A]">
                    {activeCuriosityTopic.title}
                  </h3>
                </div>
                {activeCuriosityTopic.ecosistemaPeru[0] && (
                  <a
                    href={activeCuriosityTopic.ecosistemaPeru[0].href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#0F5E59] ring-1 ring-[#99E2D8] hover:bg-[#0F766E] hover:text-white"
                  >
                    <span>
                      {getEntityScopeLabel(activeCuriosityTopic.ecosistemaPeru[0].href)}:{" "}
                      {activeCuriosityTopic.ecosistemaPeru[0].name}
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[#134E4A]">
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                <span>
                  <strong>Idea gratis hoy:</strong> {activeCuriosityTopic.ideaGratuita}
                </span>
              </p>
            </section>
          )}

          {liveCareers.length === 0 ? (
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <h3 className="text-sm font-extrabold text-[#0B1B3A]">
                Elige un tema para empezar la charla
              </h3>
              <p className="mt-0.5 text-xs text-[#475569]">
                Al conversar en el chat, aquí aparecerán carreras reales del catálogo listas para comparar.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STARTER_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      onPatchMemory({ interesesIds: [card.id] });
                      onAskQuestion(card.prompt);
                    }}
                    className="flex cursor-pointer flex-col items-start rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-left transition-colors hover:border-[#0F766E] hover:bg-[#F0FDF4]/60 disabled:opacity-50"
                  >
                    <span className="text-sm font-extrabold text-[#0B1B3A]">
                      {card.title}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {card.desc}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <ChatBoardCareersSection
              liveCareers={liveCareers}
              comparePair={comparePair}
              compareIds={compareIds}
              loading={loading}
              onToggleCompare={toggleCompare}
              onClearCompare={() => setCompareIds([])}
              onAskQuestion={onAskQuestion}
              onOpenCatalog={onOpenCatalog}
            />
          )}
        </>
      )}
    </div>
  );
}
