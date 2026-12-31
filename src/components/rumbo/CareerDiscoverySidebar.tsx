"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import type { CareerCsvRow } from "@/lib/schemas";
import type { RelatedCareerItem } from "@/lib/related-careers";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface CareerDiscoverySidebarProps {
  career: CareerCsvRow;
  competenciasClave: string[];
  related: RelatedCareerItem[];
}

export function CareerDiscoverySidebar({
  career,
  competenciasClave,
  related,
}: CareerDiscoverySidebarProps) {
  const [pulse, setPulse] = useState<"si" | "dudas" | "no" | null>(null);

  return (
    <aside className="space-y-6">
      {/* 1. Skills y conocimientos en 1 vistazo */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold tracking-tight text-[#0E1117]">
          Skills y conocimientos clave
        </h2>
        <div className="mt-3.5 flex flex-wrap gap-2">
          {career.cursos_relacionados.map((curso) => (
            <span
              key={curso}
              className="rounded-full border border-[#D4D4D8] bg-[#F4F4F5] px-3 py-1 text-xs font-bold text-[#0E1117] sm:text-sm"
            >
              {curso.charAt(0).toUpperCase() + curso.slice(1)}
            </span>
          ))}
          {career.intereses_afines.map((interes) => (
            <span
              key={interes}
              className="rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-semibold text-[#4E5563] sm:text-sm"
            >
              {interes.charAt(0).toUpperCase() + interes.slice(1)}
            </span>
          ))}
        </div>
        {competenciasClave.length > 0 && (
          <p className="mt-4 border-t border-[#E4E4E7] pt-3.5 text-sm leading-relaxed text-[#4E5563]">
            <strong className="text-[#0E1117]">En la práctica pide:</strong>{" "}
            {competenciasClave.slice(0, 3).join(" · ")}.
          </p>
        )}
      </section>

      {/* 2. Mini-check rápido para abrir exploración */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <p className="text-base font-extrabold tracking-tight text-[#0E1117]">
          ¿Te ves haciendo esto?
        </p>
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          {(
            [
              ["si", "Sí me llama"],
              ["dudas", "Tengo dudas"],
              ["no", "No es lo mío"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPulse(id)}
              className={`min-h-10 cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-bold transition-[background-color,color,border-color] duration-150 sm:text-sm ${
                pulse === id
                  ? "border-[#D94B1E] bg-[#FFF1EB] text-[#9A2F0C]"
                  : "border-[#E4E4E7] bg-[#F4F4F5]/60 text-[#14181F] hover:border-[#0E1117] hover:bg-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {pulse === "si" && (
          <div className="mt-3.5 rounded-xl border border-[#157A4B]/20 bg-[#EAF7F0] p-4 text-sm text-[#0F5936]">
            <p className="font-semibold">
              Buen punto de partida. Compárala en el Test vocacional para explorar opciones igual de afines.
            </p>
            <Link
              href="/?vista=orientador"
              className="mt-2.5 inline-flex items-center gap-1.5 font-extrabold text-[#0F5936] underline underline-offset-2"
            >
              <span>Test vocacional</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {pulse === "dudas" && (
          <div className="mt-3.5 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-4 text-sm text-[#14181F]">
            <p>
              Prueba una actividad gratuita en <strong>Recursos para explorar hoy</strong> o revisa abajo carreras parecidas.
            </p>
          </div>
        )}

        {pulse === "no" && related[0] && (
          <div className="mt-3.5 rounded-xl border border-[#D97706]/25 bg-[#FFFBEB] p-4 text-sm text-[#78350F]">
            <p>
              Normal descartar. Si te llama parte de esta área, revisa{" "}
              <Link
                href={`/carreras/${related[0].career.id}`}
                className="font-extrabold underline underline-offset-2"
              >
                {related[0].career.nombre}
              </Link>{" "}
              o explora otras rutas en el Test vocacional.
            </p>
          </div>
        )}
      </section>

      {/* 3. Carreras relacionadas por habilidades y sector */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold tracking-tight text-[#0E1117]">
            Carreras relacionadas
          </h2>
          <Link
            href="/?vista=catalogo"
            className="text-sm font-bold text-[#B83B12] hover:underline"
          >
            Ver catálogo
          </Link>
        </div>
        <p className="mt-1 text-sm text-[#4E5563]">
          Opciones afines por habilidades, cursos o sector para ampliar tu panorama.
        </p>

        <div className="mt-4 space-y-2.5">
          {related.map(({ career: rel, reason }) => {
            const relCost = getCareerCostInfo(
              rel.pension_mensual_min_soles_ref,
              rel.pension_mensual_max_soles_ref
            );
            return (
              <Link
                key={rel.id}
                href={`/carreras/${rel.id}`}
                className="group block rounded-xl border border-[#E4E4E7] bg-[#F4F4F5]/45 p-3.5 transition-[border-color,background-color] duration-150 hover:border-[#0E1117] hover:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[15px] font-extrabold text-[#0E1117] transition-colors group-hover:text-[#D94B1E]">
                    {rel.nombre}
                  </span>
                  <ArrowRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-hover:text-[#D94B1E]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs font-bold text-[#0F5936]">
                  {reason}
                </p>
                <p className="font-data mt-1 text-xs text-[#4E5563] sm:text-sm">
                  {rel.tipo === "Programa técnico" ? "Técnica" : "Universitaria"} ·{" "}
                  {rel.duracion_anios} años ·{" "}
                  {relCost.hasPublic ? "Con opción estatal*" : relCost.chipText}
                </p>
              </Link>
            );
          })}
        </div>

        <Link
          href="/?vista=orientador"
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#D4D4D8] bg-white px-4 py-2 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#D94B1E] hover:text-[#9A2F0C]"
        >
          <Compass className="h-4 w-4 text-[#D94B1E]" aria-hidden="true" />
          <span>Test vocacional</span>
        </Link>
      </section>
    </aside>
  );
}
