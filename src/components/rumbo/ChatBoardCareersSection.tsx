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
        <section className="rounded-2xl border-2 border-[#0B1B3A]/20 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#0B1B3A]">
              <Scale className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
              <span>Mini-comparador rápido</span>
            </h3>
            <button
              type="button"
              onClick={onClearCompare}
              className="cursor-pointer text-xs font-bold text-[#475569] hover:text-[#0B1B3A]"
            >
              Limpiar
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            {comparePair.map((item) => {
              const c = item.career;
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              const salary = getCareerSalaryRange(c.id);
              return (
                <div key={c.id} className="space-y-1.5 rounded-xl bg-[#F8FAFC] p-3">
                  <Link
                    href={`/carreras/${c.id}`}
                    className="block font-extrabold text-[#0B1B3A] hover:text-[#F25C1F]"
                  >
                    {c.nombre}
                  </Link>
                  <p className="text-[#475569]">
                    <strong>Duración:</strong> {c.duracion_anios} años
                  </p>
                  <p className="text-[#475569]">
                    <strong>Pensión:</strong>{" "}
                    {cost.hasPublic ? "Pública sin pensión" : cost.chipText}
                  </p>
                  <p className="text-[#475569]">
                    <strong>Ingreso ref.:</strong> {salary.label}
                  </p>
                  <p className="text-[#15803D]">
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
            className="mt-3 flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0B1B3A] px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#162C59] disabled:opacity-50"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Compararlas en el chat</span>
          </button>
        </section>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-sm font-extrabold text-[#0B1B3A]">
            Carreras conectadas a tu charla ({liveCareers.length})
          </h3>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="cursor-pointer text-xs font-bold text-[#0F5E59] hover:underline"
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
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition-colors hover:border-[#0F766E]/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CareerAreaIcon area={c.area} className="h-8 w-8 shrink-0" />
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isTech
                            ? "bg-[#F0FDF4] text-[#15803D]"
                            : "bg-[#EEF2F8] text-[#0B1B3A]"
                        }`}
                      >
                        {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="max-w-[110px] truncate">
                        {market.senialCorta2030}
                      </span>
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-base font-extrabold leading-snug text-[#0B1B3A]">
                    {c.nombre}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                    {item.diaReal}
                  </p>

                  <div className="mt-2.5 space-y-1 rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#475569]">Pensión:</span>
                      <span
                        className={`font-bold tabular-nums ${
                          cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                        }`}
                      >
                        {cost.hasPublic ? "Pública sin pensión" : cost.chipText}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[#475569]">
                        <span>Ingreso inicial</span>
                        <SalaryRefHint />
                      </span>
                      <span className="font-bold tabular-nums text-[#0B1B3A]">
                        {salary.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E2E8F0] pt-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      onAskQuestion(
                        `Cuéntame más sobre ${c.nombre}: qué hace en el día a día y cómo se ve en Perú.`,
                        c.id
                      )
                    }
                    className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#E6F5F2] px-2.5 py-1.5 text-xs font-bold text-[#0F5E59] transition-colors hover:bg-[#0F766E] hover:text-white disabled:opacity-50"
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
                        ? "border-[#16A34A] bg-[#16A34A] text-white"
                        : "border-[#CBD5E1] bg-white text-[#0B1B3A] hover:border-[#0B1B3A]"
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
                    className="inline-flex min-h-9 items-center justify-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#F8FAFC]"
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
