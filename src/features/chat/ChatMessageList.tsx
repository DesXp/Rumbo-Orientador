"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { parseCompactCareerBullet } from "@/lib/chat-bullet-format";
import { TraceDetails, type TraceStep } from "@/components/ui/trace";

export interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  motor?: "gemini" | "openrouter" | "determinista_csv" | "circuit_breaker";
  trace?: {
    steps: TraceStep[];
    sources: string[];
  };
}

export interface CatalogCareerRef {
  id: string;
  nombre: string;
  tipo?: "Carrera universitaria" | "Programa técnico";
  duracionAnios?: number;
  pensionMinSolesRef?: number;
  pensionMaxSolesRef?: number;
}

interface ChatMessageListProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  greetingText: string;
  messages: ChatMessage[];
  loading: boolean;
  latestLiveAgentId?: string | null;
  catalogCareers?: CatalogCareerRef[];
  starterSlot?: React.ReactNode;
  showCatalogLink?: boolean;
  onOpenCatalogCareer?: (careerId: string) => void;
  onOpenCatalog?: () => void;
}

function getMotorBadgeLabel(motor: NonNullable<ChatMessage["motor"]>): string {
  switch (motor) {
    case "gemini":
    case "openrouter":
      return "Rumbo IA";
    case "circuit_breaker":
      return "Apoyo humano";
    default:
      return "Catálogo oficial";
  }
}

function getMotorBadgeClass(motor: NonNullable<ChatMessage["motor"]>): string {
  if (motor === "gemini" || motor === "openrouter") {
    return "bg-[#EFEAE0] text-[#0E1117]";
  }
  if (motor === "circuit_breaker") {
    return "bg-[#FFF1EB] text-[#8F2A09]";
  }
  return "bg-[#F6F3EC] text-[#4E5563] ring-1 ring-[#E2DBD0]";
}

function renderInlineFormatted(
  text: string,
  careerRegex: RegExp | null,
  careerLookup: Map<string, CatalogCareerRef>,
  onOpenCatalogCareer?: (careerId: string) => void
): { nodes: React.ReactNode[]; matchedAnyCareer: boolean } {
  let matchedAnyCareer = false;
  const boldParts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  const nodes: React.ReactNode[] = [];

  boldParts.forEach((part, bIdx) => {
    const isBold = part.startsWith("**") && part.endsWith("**") && part.length > 4;
    const isItalic = !isBold && part.startsWith("*") && part.endsWith("*") && part.length > 2;
    const clean = isBold ? part.slice(2, -2) : isItalic ? part.slice(1, -1) : part;

    if (!careerRegex || !onOpenCatalogCareer) {
      nodes.push(
        isBold ? (
          <strong key={`b-${bIdx}`} className="font-bold text-[#0E1117]">
            {clean}
          </strong>
        ) : (
          <React.Fragment key={`t-${bIdx}`}>{clean}</React.Fragment>
        )
      );
      return;
    }

    const segments = clean.split(careerRegex);
    segments.forEach((seg, sIdx) => {
      const hit = careerLookup.get(seg.toLowerCase());
      if (hit) {
        matchedAnyCareer = true;
        nodes.push(
          <button
            key={`c-${bIdx}-${sIdx}`}
            type="button"
            onClick={() => onOpenCatalogCareer(hit.id)}
            title={`Ver ${hit.nombre} en el catálogo`}
            className="inline cursor-pointer font-bold text-[#B83B12] underline decoration-[#D94B1E]/45 underline-offset-2 transition-colors hover:text-[#8F2A09] hover:decoration-[#8F2A09]"
          >
            {seg}
          </button>
        );
      } else if (seg) {
        nodes.push(
          isBold ? (
            <strong key={`b-${bIdx}-${sIdx}`} className="font-bold text-[#0E1117]">
              {seg}
            </strong>
          ) : (
            <React.Fragment key={`t-${bIdx}-${sIdx}`}>{seg}</React.Fragment>
          )
        );
      }
    });
  });

  return { nodes, matchedAnyCareer };
}

function renderCompactCareerDetails(
  text: string,
  careerRegex: RegExp | null,
  careerLookup: Map<string, CatalogCareerRef>,
  onOpenCatalogCareer?: (careerId: string) => void
): React.ReactNode | null {
  if (!careerRegex || !onOpenCatalogCareer) return null;
  const parsed = parseCompactCareerBullet(text, careerRegex, careerLookup);
  if (!parsed) return null;

  const { career, explanation } = parsed;
  const typeLabel = career.tipo === "Programa técnico" ? "Técnica" : career.tipo === "Carrera universitaria" ? "Universitaria" : null;
  const costLabel = career.pensionMinSolesRef === undefined || career.pensionMaxSolesRef === undefined
    ? null
    : career.pensionMinSolesRef === 0
      ? `Pública sin pensión · privada hasta S/ ${career.pensionMaxSolesRef.toLocaleString("es-PE")}/mes`
      : `Pensión ref. S/ ${career.pensionMinSolesRef.toLocaleString("es-PE")}–${career.pensionMaxSolesRef.toLocaleString("es-PE")}/mes`;

  return (
    <div className="min-w-0 text-left">
      <button
        type="button"
        onClick={() => onOpenCatalogCareer(career.id)}
        title={`Ver ${career.nombre} en el catálogo`}
        className="block max-w-full cursor-pointer text-left font-bold leading-snug text-[#B83B12] underline decoration-[#D94B1E]/45 underline-offset-2 hover:text-[#8F2A09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E]"
      >
        {career.nombre}
      </button>
      <p className="font-data mt-0.5 text-xs leading-snug text-[#4E5563]">
        {[typeLabel, career.duracionAnios ? `${career.duracionAnios} años` : null, costLabel].filter(Boolean).join(" · ")}
      </p>
      {explanation && (
        <p className="mt-0.5 text-xs leading-snug text-[#14181F]">
          {explanation}
        </p>
      )}
    </div>
  );
}

function AgentMessageBubble({
  message,
  careerRegex,
  careerLookup,
  onOpenCatalogCareer,
}: {
  message: ChatMessage;
  careerRegex: RegExp | null;
  careerLookup: Map<string, CatalogCareerRef>;
  onOpenCatalogCareer?: (careerId: string) => void;
}) {
  const [traceOpen, setTraceOpen] = useState(false);
  const hasTrace = Boolean(
    message.trace &&
      (message.trace.steps.length > 0 || message.trace.sources.length > 0)
  );
  const sourcesCount = message.trace?.sources.length ?? 0;

  const lines = message.text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const renderedBlocks = lines.map((line, idx) => {
    const bulletMatch = line.match(/^(?:[•\-*])\s+(.+)$/);
    const content = bulletMatch ? bulletMatch[1] : line;
    const compactCareer = bulletMatch
      ? renderCompactCareerDetails(
          content,
          careerRegex,
          careerLookup,
          onOpenCatalogCareer
        )
      : null;
    if (compactCareer) {
      return (
        <div key={idx} className="flex min-w-0 items-start gap-2 text-left">
          {bulletMatch && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D94B1E]" aria-hidden="true" />}
          <div className="min-w-0 flex-1">{compactCareer}</div>
        </div>
      );
    }
    const { nodes } = renderInlineFormatted(
      content,
      careerRegex,
      careerLookup,
      onOpenCatalogCareer
    );
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 leading-snug">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D94B1E]" aria-hidden="true" />
          <span>{nodes}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="leading-snug">
        {nodes}
      </p>
    );
  });

  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-[#E2DBD0] bg-[#FDFBF7] px-3.5 py-2.5 text-[13.5px] text-[#14181F]">
      {message.motor === "circuit_breaker" && (
        <div className="mb-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold tracking-wide ${getMotorBadgeClass(
              message.motor
            )}`}
          >
            {getMotorBadgeLabel(message.motor)}
          </span>
        </div>
      )}

      <div className="space-y-1.5">{renderedBlocks}</div>

      {hasTrace && sourcesCount > 0 && (
        <div className="mt-2 border-t border-[#E2DBD0] pt-1.5">
          <button
            type="button"
            onClick={() => setTraceOpen((prev) => !prev)}
            aria-expanded={traceOpen}
            aria-label={`Ver fuentes y verificación (${sourcesCount})`}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#4E5563] transition-colors hover:text-[#0E1117] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D94B1E]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#157A4B]" aria-hidden="true" />
            <span>
              {traceOpen ? "Ocultar fuentes" : `Fuentes (${sourcesCount})`}
            </span>
          </button>

          {traceOpen && message.trace && (
            <div className="mt-2 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] px-3 py-2 text-xs">
              <TraceDetails
                steps={message.trace.steps}
                sources={message.trace.sources}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ChatMessageList({
  scrollRef,
  greetingText,
  messages,
  loading,
  latestLiveAgentId = null,
  catalogCareers = [],
  starterSlot,
  onOpenCatalogCareer,
}: ChatMessageListProps) {
  const reduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);

  const { careerLookup, careerRegex } = useMemo(() => {
    const lookup = new Map<string, CatalogCareerRef>();
    if (catalogCareers.length === 0) {
      return { careerLookup: lookup, careerRegex: null };
    }
    const sorted = [...catalogCareers].sort((a, b) => b.nombre.length - a.nombre.length);
    for (const c of sorted) {
      lookup.set(c.nombre.toLowerCase(), c);
    }
    const escaped = sorted.map((c) =>
      c.nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    return {
      careerLookup: lookup,
      careerRegex: new RegExp(`(${escaped.join("|")})`, "gi"),
    };
  }, [catalogCareers]);

  const scrollToBottom = useCallback(
    (smooth = false) => {
      const el = scrollRef.current;
      if (!el) return;
      if (smooth) {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      } else {
        el.scrollTop = el.scrollHeight;
      }
    },
    [scrollRef]
  );

  useLayoutEffect(() => {
    stickToBottomRef.current = true;
    setShowJumpDown(false);
    scrollToBottom(false);
  }, [messages.length, loading, scrollToBottom]);

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) {
        scrollToBottom(false);
      }
    });
    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 48;
    stickToBottomRef.current = nearBottom;
    setShowJumpDown(!nearBottom);
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-[#F6F3EC]">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        aria-live="polite"
        className="flex-1 overflow-y-auto px-5 py-3 text-sm"
      >
        <div ref={contentRef} className="space-y-3.5 pb-1">
          <motion.div
            key={greetingText}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="rounded-2xl rounded-tl-sm border border-[#E2DBD0] bg-[#FDFBF7] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#14181F]"
          >
            <p>{greetingText}</p>
          </motion.div>

          {messages.map((m) => {
            const animateEntrance =
              !reduceMotion && m.role === "agent" && m.id === latestLiveAgentId;

            return (
              <motion.div
                key={m.id}
                initial={
                  animateEntrance
                    ? { opacity: 0, y: 10, scale: 0.985 }
                    : false
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                {m.role === "user" ? (
                  <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-br-sm bg-[#0E1117] px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-[#FDFBF7]">
                    <p>{m.text}</p>
                  </div>
                ) : (
                  <AgentMessageBubble
                    message={m}
                    careerRegex={careerRegex}
                    careerLookup={careerLookup}
                    onOpenCatalogCareer={onOpenCatalogCareer}
                  />
                )}
              </motion.div>
            );
          })}

          {starterSlot}

          {loading && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[#E2DBD0] bg-[#FDFBF7] px-3.5 py-2.5 text-xs font-semibold text-[#0E1117]"
            >
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D94B1E]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D94B1E] [animation-delay:140ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D94B1E] [animation-delay:280ms]" />
              </span>
              <span>Rumbo está escribiendo…</span>
            </motion.div>
          )}
        </div>
      </div>

      {showJumpDown && (
        <button
          type="button"
          onClick={() => {
            stickToBottomRef.current = true;
            setShowJumpDown(false);
            scrollToBottom(true);
          }}
          className="absolute right-4 bottom-2.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#0E1117] px-3 py-1 text-xs font-bold text-[#FDFBF7] shadow-md transition-transform hover:scale-[1.03]"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ir al final</span>
        </button>
      )}
    </div>
  );
}
