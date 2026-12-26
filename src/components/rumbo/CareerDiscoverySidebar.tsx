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
    <aside className="space-y-5">
      {/* 1. Skills y conocimientos en 1 vistazo */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          Skills y conocimientos clave
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {career.cursos_relacionados.map((curso) => (
            <span
              key={curso}
              className="rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#0B1B3A]"
            >
              {curso.charAt(0).toUpperCase() + curso.slice(1)}
            </span>
          ))}
          {career.intereses_afines.map((interes) => (
            <span
              key={interes}
              className="rounded-full bg-[#EEF2F8] px-2.5 py-1 text-xs font-bold text-[#334155]"
            >
              {interes.charAt(0).toUpperCase() + interes.slice(1)}
            </span>
          ))}
        </div>
        {competenciasClave.length > 0 && (
          <p className="mt-3 border-t border-[#E2E8F0] pt-2.5 text-xs leading-relaxed text-[#475569]">
            <strong className="text-[#0B1B3A]">En la práctica pide:</strong>{" "}
            {competenciasClave.slice(0, 3).join(" · ")}.
          </p>
        )}
      </section>

      {/* 2. Mini-check rápido para abrir exploración */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          ¿Te ves haciendo esto?
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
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
              className={`cursor-pointer rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
                pulse === id
                  ? "border-[#F25C1F] bg-[#FFF4EE] text-[#B83B0B]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#0B1B3A]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {pulse === "si" && (
          <div className="mt-3 rounded-xl bg-[#F0FDF4] p-3 text-xs text-[#14532D]">
            <p className="font-bold">
              Buen inicio. Compárala con tus 3 rutas personalizadas (4–5 min) para descubrir opciones igual de afines.
            </p>
            <Link
              href="/?vista=orientador"
              className="mt-2 inline-flex items-center gap-1 font-extrabold text-[#15803D] underline"
            >
              <span>Hacer recorrido rápido</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {pulse === "dudas" && (
          <div className="mt-3 rounded-xl bg-[#EEF2F8] p-3 text-xs text-[#0B1B3A]">
            <p>
              Prueba una actividad gratuita en <strong>Recursos para explorar hoy</strong> o revisa abajo carreras parecidas.
            </p>
          </div>
        )}

        {pulse === "no" && related[0] && (
          <div className="mt-3 rounded-xl bg-[#FFFBEB] p-3 text-xs text-[#78350F]">
            <p>
              Normal descartar. Si te llama parte de esta área, revisa{" "}
              <Link
                href={`/carreras/${related[0].career.id}`}
                className="font-extrabold underline"
              >
                {related[0].career.nombre}
              </Link>{" "}
              o explora según tus intereses en el orientador.
            </p>
          </div>
        )}
      </section>

      {/* 3. Carreras relacionadas por habilidades y sector */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            Carreras relacionadas
          </h2>
          <Link
            href="/?vista=catalogo"
            className="text-xs font-bold text-[#0F766E] hover:underline"
          >
            Ver las 40
          </Link>
        </div>
        <p className="mt-0.5 text-xs text-[#475569]">
          Opciones parecidas por habilidades, cursos o sector para ampliar tu panorama.
        </p>

        <div className="mt-3 space-y-2.5">
          {related.map(({ career: rel, reason }) => {
            const relCost = getCareerCostInfo(
              rel.pension_mensual_min_soles_ref,
              rel.pension_mensual_max_soles_ref
            );
            return (
              <Link
                key={rel.id}
                href={`/carreras/${rel.id}`}
                className="group block rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0B1B3A] hover:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                    {rel.nombre}
                  </span>
                  <ArrowRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#475569] group-hover:text-[#F25C1F]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs font-semibold text-[#0F766E]">
                  {reason}
                </p>
                <p className="mt-1 text-xs text-[#475569]">
                  {rel.tipo === "Programa técnico" ? "Técnica" : "Universitaria"} ·{" "}
                  {rel.duracion_anios} años ·{" "}
                  {relCost.hasPublic ? "Pública sin pensión" : relCost.chipText}
                </p>
              </Link>
            );
          })}
        </div>

        <Link
          href="/?vista=orientador"
          className="mt-4 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#0B1B3A]/20 bg-[#EEF2F8] px-3 py-2 text-xs font-extrabold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A]"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Descubrir mis 3 rutas recomendadas</span>
        </Link>
      </section>
    </aside>
  );
}
