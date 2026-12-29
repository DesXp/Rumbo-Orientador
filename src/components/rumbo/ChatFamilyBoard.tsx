"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  MessageSquarePlus,
  Send,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  PARENT_GRADE_CHECKLISTS,
  type SchoolGradeId,
} from "@/lib/family-guide-data";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface ChatFamilyBoardProps {
  liveCareers: CatalogExplorerItem[];
  loading: boolean;
  onAskQuestion: (prompt: string) => void;
  onOpenFamilies: () => void;
}

const GRADES: SchoolGradeId[] = ["3ro", "4to", "5to"];

const QUICK_FAMILY_PROMPTS = [
  "¿Cómo tramito el SISFOH para Beca 18 con tiempo?",
  "¿Qué diferencia hay entre técnica (3 años) y universidad?",
  "¿Qué es una EESP pedagógica y cómo verifico si está licenciada?",
];

export function ChatFamilyBoard({
  liveCareers,
  loading,
  onAskQuestion,
  onOpenFamilies,
}: ChatFamilyBoardProps) {
  const [grade, setGrade] = useState<SchoolGradeId>("4to");
  const checklist = PARENT_GRADE_CHECKLISTS[grade];

  const whatsappSummaryUrl = (() => {
    const lines = [
      "*Resumen de nuestra consulta en Rumbo Perú*",
      "",
      ...(liveCareers.length > 0
        ? [
            "Opciones revisadas:",
            ...liveCareers.slice(0, 3).map((item) => {
              const c = item.career;
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              return `• ${c.nombre} (${c.duracion_anios} años · ${cost.hasPublic ? "Pública sin pensión" : cost.chipText})`;
            }),
            "",
          ]
        : []),
      `Checklist (${checklist.label}):`,
      ...checklist.items.map((i) => `• ${i.title}`),
      "",
      "Verifica licenciamiento en TUNI.PE y MINEDU.",
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
  })();

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto pr-0.5">
      <section className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span>Pizarra para familias</span>
            </p>
            <h2 className="font-display mt-0.5 text-base font-extrabold text-[#0E1117]">
              Trámites y consultas clave por grado
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenFamilies}
            className="cursor-pointer rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-3 py-1.5 text-xs font-bold text-[#0E1117] hover:border-[#0E1117]"
          >
            Guía completa →
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Grado escolar">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={grade === g}
              onClick={() => setGrade(g)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                grade === g
                  ? "border-[#0E1117] bg-[#0E1117] text-[#FDFBF7]"
                  : "border-[#CBC2B3] bg-[#F6F3EC] text-[#4E5563] hover:border-[#0E1117]"
              }`}
            >
              {PARENT_GRADE_CHECKLISTS[g].label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2">
          {checklist.items.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3"
            >
              <p className="flex items-start gap-1.5 text-xs font-extrabold text-[#0E1117]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]" aria-hidden="true" />
                <span>{item.title}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                {item.detail}
              </p>
              {item.linkHref && item.linkLabel && (
                <a
                  href={item.linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F5936] hover:underline"
                >
                  <span>{item.linkLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 shadow-xs">
        <h3 className="font-display text-sm font-extrabold text-[#0E1117]">
          Preguntas frecuentes para consultar ahora
        </h3>
        <div className="mt-2.5 space-y-2">
          {QUICK_FAMILY_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => onAskQuestion(q)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] px-3 py-2.5 text-left text-xs font-bold text-[#14181F] transition-colors hover:border-[#157A4B] hover:bg-[#EAF7F0] disabled:opacity-50"
            >
              <span>{q}</span>
              <MessageSquarePlus className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2DBD0] pt-3">
          <span className="text-xs font-semibold text-[#4E5563]">
            Guarda o envía este checklist a tu familia:
          </span>
          <a
            href={whatsappSummaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#157A4B] px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#0F5936]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Enviar por WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
