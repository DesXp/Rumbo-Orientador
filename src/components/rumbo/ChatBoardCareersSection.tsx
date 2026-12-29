"use client";

import React from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  MessageSquarePlus,
  Scale,
  TrendingUp,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";

interface ChatBoardCareersSectionProps {
  liveCareers: CatalogExplorerItem[];
  comparePair: CatalogExplorerItem[];
  compareIds: string[];
  loading: boolean;
  onToggleCompare: (id: string) => void;
  onClearCompare: () => void;
  onAskQuestion: (prompt: string, careerId?: string) => void;
  onOpenCatalog: () => void;
}

export function ChatBoardCareersSection({
  liveCareers,
  comparePair,
  compareIds,
  loading,
  onToggleCompare,
  onClearCompare,
  onAskQuestion,
  onOpenCatalog,
}: ChatBoardCareersSectionProps) {
  return (
    <>
      {comparePair.length === 2 && (
        <section className="rounded-2xl border border-[#0E1117]/25 bg-[#FDFBF7] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#0E1117]">
              <Scale className="h-4 w-4 text-[#D94B1E]" aria-hidden="true" />
              <span>Mini-comparador rápido</span>
            </h3>
            <button
              type="button"
              onClick={onClearCompare}
              className="cursor-pointer text-xs font-bold text-[#4E5563] hover:text-[#0E1117]"
            >
              Limpiar
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4 divide-x divide-[#E2DBD0] text-xs">
            {comparePair.map((item, idx) => {
              const c = item.career;
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              const salary = getCareerSalaryRange(c.id);
              return (
                <div key={c.id} className={idx === 1 ? "space-y-1.5 pl-4" : "space-y-1.5"}>
                  <Link
                    href={`/carreras/${c.id}`}
                    className="block font-display text-sm font-extrabold text-[#0E1117] hover:text-[#B83B12]"
                  >
                    {c.nombre}
                  </Link>
                  <p className="font-data text-[#4E5563]">
                    <strong>Duración:</strong> {c.duracion_anios} años
                  </p>
                  <p className="font-data text-[#4E5563]">
                    <strong>Pensión:</strong>{" "}
                    {cost.hasPublic ? "Pública S/ 0" : cost.chipText}
                  </p>
                  <p className="font-data text-[#4E5563]">
                    <strong>Ingreso ref.:</strong> {salary.label}
                  </p>
                  <p className="text-[#0F5936]">
                    <strong>Ventaja humana:</strong> {item.habilidadesHumanas[0]}
                  </p>
                </div>
              );
            })}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              onAskQuestion(
                `Compara ${comparePair[0].career.nombre} vs ${comparePair[1].career.nombre}: en qué se diferencian en el día a día y en salida laboral en Perú.`
              )
            }
            className="mt-3 flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0E1117] px-3 py-1.5 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#1F2937] disabled:opacity-50"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Compararlas en el chat</span>
          </button>
        </section>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="font-display text-sm font-extrabold text-[#0E1117]">
            Carreras conectadas a tu charla ({liveCareers.length})
          </h3>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="cursor-pointer text-xs font-bold text-[#B83B12] hover:underline"
          >
            Ver las 40 carreras →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {liveCareers.map((item) => {
            const c = item.career;
            const isTech = c.tipo === "Programa técnico";
            const cost = getCareerCostInfo(
              c.pension_mensual_min_soles_ref,
              c.pension_mensual_max_soles_ref
            );
            const salary = getCareerSalaryRange(c.id);
            const market = getCareerMarketContext(c);
            const isCompared = compareIds.includes(c.id);

            return (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 transition-colors hover:border-[#0E1117]/50"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CareerAreaIcon area={c.area} className="h-7 w-7 shrink-0 text-[#0E1117]" />
                      <span
                        className={`font-data rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isTech
                            ? "bg-[#EAF7F0] text-[#0F5936]"
                            : "bg-[#EFEAE0] text-[#0E1117]"
                        }`}
                      >
                        {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#157A4B]">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{market.senialCorta2030}</span>
                  </p>

                  <h4 className="mt-2.5 font-display text-base font-extrabold leading-snug text-[#0E1117]">
                    {c.nombre}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4E5563]">
                    {item.diaReal}
                  </p>

                  <div className="mt-3 divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] text-xs">
                    <div className="flex items-center justify-between gap-2 py-1.5">
                      <span className="text-[#4E5563]">Pensión</span>
                      <span
                        className={`font-data font-bold ${
                          cost.hasPublic ? "text-[#157A4B]" : "text-[#0E1117]"
                        }`}
                      >
                        {cost.hasPublic ? "Pública S/ 0" : cost.chipText}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 py-1.5">
                      <span className="inline-flex items-center gap-1 text-[#4E5563]">
                        <span>Ingreso inicial</span>
                        <SalaryRefHint />
                      </span>
                      <span className="font-data font-bold text-[#0E1117]">
                        {salary.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      onAskQuestion(
                        `Cuéntame más sobre ${c.nombre}: qué hace en el día a día y cómo se ve en Perú.`,
                        c.id
                      )
                    }
                    className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#EFEAE0] px-2.5 py-1.5 text-xs font-bold text-[#0E1117] transition-colors hover:bg-[#0E1117] hover:text-[#FDFBF7] disabled:opacity-50"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preguntar</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={isCompared}
                    onClick={() => onToggleCompare(c.id)}
                    className={`inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      isCompared
                        ? "border-[#157A4B] bg-[#157A4B] text-[#FDFBF7]"
                        : "border-[#CBC2B3] bg-[#F6F3EC] text-[#0E1117] hover:border-[#0E1117]"
                    }`}
                  >
                    {isCompared ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isCompared ? "Listo" : "Comparar"}</span>
                  </button>
                  <Link
                    href={`/carreras/${c.id}`}
                    className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-2.5 py-1.5 text-xs font-bold text-[#0E1117] transition-colors hover:border-[#0E1117]"
                  >
                    <span>Página</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
