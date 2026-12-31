"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Compass,
  Eye,
  ExternalLink,
  Heart,
  Plus,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/types/catalog";
import {
  formatEscoLine,
  getCareerEscoProfile,
} from "@/lib/career-esco-profile";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getBenefitHighlights } from "@/lib/career-resources";
import { RELOCATION_MONTHLY_REF } from "@/lib/family-budget";
import {
  getCareerActivityDomain,
  getCareerEntryNotes,
  getCareerPathwayNote,
  getCareerWorkContexts,
} from "@/lib/career-guidance-tags";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerScorecard } from "@/lib/compare-metrics";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";
import { Button } from "@/components/ui/button";

interface CatalogQuickInspectorProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSaved?: boolean;
  hideCosts?: boolean;
  onShowCosts?: () => void;
  onOpenDetail: () => void;
  onToggleCompare: () => void;
  onToggleSaved?: () => void;
  onClose: () => void;
}

const DEMAND_TONE_STYLES = {
  alta: {
    pill: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
    bar: "bg-[#059669]",
    label: "Alta",
  },
  solida: {
    pill: "bg-[#F0F9FF] text-[#075985] border border-[#BAE6FD]",
    bar: "bg-[#0284C7]",
    label: "Sólida",
  },
  competitiva: {
    pill: "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]",
    bar: "bg-[#D97706]",
    label: "Competitiva",
  },
} as const;

export function CatalogQuickInspector({
  item,
  isComparing,
  isSaved = false,
  hideCosts = false,
  onShowCosts,
  onOpenDetail,
  onToggleCompare,
  onToggleSaved,
  onClose,
}: CatalogQuickInspectorProps) {
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const activity = getCareerActivityDomain(c);
  const workContexts = getCareerWorkContexts(item.entornos);
  const esco = getCareerEscoProfile(c.id);
  const benefitHighlights = getBenefitHighlights(c.area, c.tipo).join(", ");
  const entryNotes = getCareerEntryNotes(c);
  const pathwayNote = getCareerPathwayNote(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);
  const market = getCareerMarketContext(c);
  const scorecard = getCareerScorecard(item);
  const demandStyle = DEMAND_TONE_STYLES[scorecard.demandaTono];
  const isTech = c.tipo === "Programa técnico";
  const allEntryNotes = [
    ...entryNotes,
    `Si estudias fuera de tu ciudad, suma ~S/ ${RELOCATION_MONTHLY_REF.toLocaleString("es-PE")}/mes ref. (cuarto, comida y pasajes).`,
  ];

  return (
    <aside
      aria-label={`Vista rápida de ${c.nombre}`}
      className="hidden xl:block"
    >
      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-sm xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        <div className="bg-[#0E1117] p-5 text-white">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-[#E4E4E7]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.hex }}
                aria-hidden="true"
              />
              <span>
                {c.area} · {isTech ? "Técnica" : "Universitaria"}
              </span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar vista rápida"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3.5 flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: theme.hex }}
            >
              <CareerAreaIcon area={c.area} className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-extrabold leading-snug text-white">
                {c.nombre}
              </h3>
              <p className="text-xs text-[#C7CDD6]">
                {activity.label}
                {workContexts.length > 0 ? ` · ${workContexts.join(", ")}` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {hideCosts ? (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/70 px-3.5 py-2.5 text-xs text-[#52525B]">
              <span>Montos ocultos (modo exploración)</span>
              {onShowCosts && (
                <button
                  type="button"
                  onClick={onShowCosts}
                  className="cursor-pointer font-semibold text-[#0E1117] underline underline-offset-2"
                >
                  Mostrar
                </button>
              )}
            </div>
          ) : (
            <dl className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] text-sm">
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="font-normal text-[#71717A]">Pensión (ref.)</dt>
                <dd
                  className={`font-data text-right font-semibold ${
                    cost.hasPublic ? "text-[#0F5936]" : "text-[#0E1117]"
                  }`}
                >
                  {cost.hasPublic
                    ? `Estatal o hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}*`
                    : `S/ ${c.pension_mensual_min_soles_ref.toLocaleString("es-PE")} – ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}`}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="inline-flex items-center gap-1 font-normal text-[#71717A]">
                  <span>Ingreso inicial (ref.)</span>
                  <SalaryRefHint />
                </dt>
                <dd className="font-data font-semibold text-[#0F5936]">
                  S/ {salary.min.toLocaleString("es-PE")} – {salary.max.toLocaleString("es-PE")}/mes
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <dt className="font-normal text-[#71717A]">Demanda 2030</dt>
                <dd>
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${demandStyle.pill}`}
                    title={market.senialCorta2030}
                  >
                    <span className="inline-flex items-end gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <span
                          key={step}
                          className={`w-1 rounded-full ${
                            step === 1
                              ? "h-1.5"
                              : step === 2
                                ? "h-2"
                                : step === 3
                                  ? "h-2.5"
                                  : step === 4
                                    ? "h-3"
                                    : "h-3.5"
                          } ${step <= scorecard.demanda2030 ? demandStyle.bar : "bg-[#E4E4E7]"}`}
                        />
                      ))}
                    </span>
                    <span>{demandStyle.label}</span>
                  </span>
                </dd>
              </div>
            </dl>
          )}

          {/* Enfoque O*NET / ESCO: actividades, conocimientos base y aptitudes */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Actividades centrales
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#4E5563]">
              {cleanUiCopy(item.diaReal)}
            </p>
            <dl className="mt-2.5 space-y-1.5 border-t border-[#F4F4F5] pt-2.5 text-xs">
              <div>
                <dt className="inline font-semibold text-[#18181B]">
                  Conocimientos (ESCO):{" "}
                </dt>
                <dd className="inline text-[#4E5563]">
                  {esco
                    ? formatEscoLine(esco.conocimientos)
                    : c.cursos_relacionados.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#18181B]">
                  Aptitudes clave:{" "}
                </dt>
                <dd className="inline text-[#4E5563]">
                  {esco
                    ? formatEscoLine(esco.aptitudes)
                    : item.habilidadesHumanas.slice(0, 2).join(", ")}
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#18181B]">
                  Cursos del colegio:{" "}
                </dt>
                <dd className="inline text-[#52525B]">
                  {c.cursos_relacionados.join(", ")}
                </dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#18181B]">
                  Recorrido:{" "}
                </dt>
                <dd className="inline text-[#52525B]">{pathwayNote}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[#18181B]">
                  Beneficio estudiante:{" "}
                </dt>
                <dd className="inline text-[#1B4B9B]">
                  {benefitHighlights} (Ley 26271)
                </dd>
              </div>
            </dl>
          </div>

          {item.microRetoTitulo && (
            <div className="rounded-xl border border-[#D94B1E]/20 bg-[#FFF7F3] p-3 text-xs leading-relaxed text-[#7C2D12]">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#9A2F0C]">
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Pruébalo ({item.microRetoDuracion || "7 días"})</span>
              </p>
              <p className="mt-1 text-[#4E5563]">{item.microRetoTitulo}</p>
            </div>
          )}

          {/* Enfoque Sociología (barreras reales del CSV + mudanza referencial) */}
          <div className="rounded-xl border border-[#D97706]/25 bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#78350F]">
            <p className="inline-flex items-center gap-1.5 font-bold text-[#92400E]">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Antes de postular</span>
            </p>
            <ul className="mt-1 space-y-1 text-[#78350F]">
              {allEntryNotes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Especialidades y campos de acción
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.salidas_laborales.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-medium text-[#18181B]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenDetail}
              className="w-full"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Abrir ficha completa</span>
            </Button>
            <div className={`grid gap-1.5 ${onToggleSaved ? "grid-cols-3" : "grid-cols-2"}`}>
              {onToggleSaved && (
                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={onToggleSaved}
                  className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSaved
                      ? "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
                      : "border-[#D4D4D8] bg-white text-[#0E1117] hover:border-[#BE123C] hover:text-[#BE123C]"
                  }`}
                >
                  <Heart
                    className="h-3.5 w-3.5 shrink-0"
                    fill={isSaved ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                  <span>{isSaved ? "Guardada" : "Me llama"}</span>
                </button>
              )}
              <button
                type="button"
                aria-pressed={isComparing}
                onClick={onToggleCompare}
                className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-1.5 text-xs font-semibold transition-colors ${
                  isComparing
                    ? "border-[#059669] bg-[#059669] text-white"
                    : "border-[#D4D4D8] bg-white text-[#0E1117] hover:border-[#0E1117] hover:bg-[#F4F4F5]"
                }`}
              >
                {isComparing ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{isComparing ? "Lista" : "Comparar"}</span>
              </button>
              <Link
                href={`/carreras/${c.id}`}
                className="inline-flex min-h-10 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#D4D4D8] bg-white px-1.5 py-1.5 text-xs font-semibold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#F4F4F5]"
              >
                <span>Página</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
