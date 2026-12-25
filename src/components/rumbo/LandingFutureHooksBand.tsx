"use client";

import React from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { SOCIAL_FORCES_2030 } from "@/lib/career-market-meta";

interface LandingFutureHooksBandProps {
  audience: "estudiante" | "familia";
}

const DIFFERENTIATORS = [
  {
    title: "Explica el porqué en lenguaje simple",
    detail:
      "Conecta tus intereses y fortalezas declaradas con cada carrera, sin veredictos cerrados ni jerga psicológica.",
  },
  {
    title: "Costos referenciales en soles (S/) con contexto",
    detail:
      "Compara modalidad pública sin pensión mensual, pensiones privadas y manutención por mudanza antes de decidir.",
  },
  {
    title: "Actividades prácticas gratuitas (7 días)",
    detail:
      "Cada ruta sugiere un micro-reto exploratorio gratuito para conocer de qué trata la carrera antes de postular.",
  },
  {
    title: "Guía breve para conversar en casa",
    detail:
      "Modo Familia ordena datos y preguntas concretas para conversar con calma en alrededor de 15 minutos.",
  },
] as const;

export function LandingFutureHooksBand({
  audience,
}: LandingFutureHooksBandProps) {
  return (
    <section
      aria-label="Por qué Rumbo y contexto Perú 2030"
      className="w-full bg-white py-8 sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="rounded-[24px] border border-[#E2E8F0] bg-[#EEF2F8]/65 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-[#0B1B3A] sm:text-lg">
              {audience === "familia"
                ? "Claridad financiera en soles, rutas licenciadas y cero presión comercial"
                : "3 caminos reversibles en 4–5 min, sin registro y con datos claros"}
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DIFFERENTIATORS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-extrabold text-[#0B1B3A]">
                    {item.title}
                  </p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <details className="group mt-4 rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <summary className="cursor-pointer text-sm font-extrabold text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1B3A]">
            Ver 3 tendencias con fuente (Perú 2030)
          </summary>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SOCIAL_FORCES_2030.map((force) => (
              <article
                key={force.id}
                className="flex flex-col justify-between rounded-[18px] border border-[#E2E8F0] bg-white p-5 shadow-xs"
              >
                <div>
                  <span className="inline-block rounded-full border border-[#0F766E]/25 bg-[#F0FDFA] px-2.5 py-0.5 text-xs font-extrabold text-[#0F766E]">
                    {force.etiquetaCorta}
                  </span>
                  <p className="mt-2.5 text-xl font-extrabold tabular-nums text-[#0B1B3A]">
                    {force.cifra}
                  </p>
                  <h3 className="mt-1 text-sm font-extrabold text-[#0B1B3A]">
                    {force.titulo}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                    {force.resumenCorto}
                  </p>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-[#166534]">
                    {force.impactoCarreras}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-3 text-xs text-[#475569]">
            Fuentes: {Array.from(new Set(SOCIAL_FORCES_2030.map((f) => f.fuente))).join(" · ")}.
          </p>
        </details>
      </div>
    </section>
  );
}
