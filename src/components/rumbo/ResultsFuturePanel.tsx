"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Globe2,
  ShieldCheck,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  getCareerMarketContext,
  SOCIAL_FORCES_2030,
} from "@/lib/career-market-meta";
import { getPlanTheme } from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface ResultsFuturePanelProps {
  rutas: RutaRecomendada[];
  onOpenRoute: (ruta: RutaRecomendada) => void;
}

export function ResultsFuturePanel({
  rutas,
  onOpenRoute,
}: ResultsFuturePanelProps) {
  const macroSources = Array.from(new Set(SOCIAL_FORCES_2030.map((f) => f.fuente))).join(" · ");
  const signalSources = Array.from(
    new Set(
      rutas.flatMap((r) =>
        getCareerMarketContext(r.datosOficialesCsv).senialesDemanda.map((s) => s.fuente)
      )
    )
  ).join(" · ");

  return (
    <div className="space-y-6">
      {/* Macro 2030 en Obsidian Ink */}
      <details className="rounded-[22px] bg-[#0E1117] p-5 text-[#FDFBF7] sm:p-6">
        <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDFBF7]">
          <span className="inline-flex items-center gap-2 font-display text-base font-extrabold text-[#FDFBF7] sm:text-lg">
            <Globe2 className="h-4 w-4 text-[#8FE0B7]" aria-hidden="true" />
            <span>Ver 3 tendencias macro Perú y habilidades globales 2030</span>
          </span>
        </summary>

        <p className="mt-3 text-sm leading-relaxed text-[#D6D0C4]">
          Separamos las cifras nacionales observadas (INEI, MTPE Mi Carrera y MINEDU) de las expectativas globales de grandes empleadores (WEF 2025, no predicción local).
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 divide-y divide-white/12 md:grid-cols-3 md:divide-x md:divide-y-0">
          {SOCIAL_FORCES_2030.map((force) => (
            <article key={force.id} className="pt-5 md:px-5 md:pt-0 md:first:pl-0">
              <span className="font-data text-xs font-semibold text-[#8FE0B7]">
                {force.etiquetaCorta}
              </span>
              <p className="font-data mt-2 text-2xl font-bold text-[#FDFBF7]">
                {force.cifra}
              </p>
              <h3 className="mt-1 font-display text-base font-extrabold text-[#FDFBF7]">
                {force.titulo}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D6D0C4]">
                {force.resumenCorto}
              </p>
              <p className="mt-2 border-t border-white/12 pt-2 text-xs leading-relaxed font-semibold text-[#8FE0B7]">
                {force.impactoCarreras}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-5 border-t border-white/12 pt-3 text-xs text-[#C2BCB0]">
          Fuentes: {macroSources}.
        </p>
      </details>

      {/* Señales 2030 editoriales sin cajas anidadas */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#0E1117] sm:text-2xl">
            Qué impulsa y qué cambia en tus 3 caminos al 2030
          </h2>
          <p className="mt-0.5 text-sm text-[#4E5563]">
            Señales cualitativas para evaluar empleabilidad real antes de elegir (sin porcentajes inventados).
          </p>
        </div>

        <div className="space-y-5">
          {rutas.map((ruta) => {
            const c = ruta.datosOficialesCsv;
            const theme = getPlanTheme(ruta.rol);
            const market = getCareerMarketContext(c);

            return (
              <article
                key={ruta.carreraId}
                className="rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2DBD0] pb-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] text-[#0E1117]">
                      <CareerAreaIcon area={c.area} className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            theme.key === "A"
                              ? "solidBrand"
                              : theme.key === "B"
                                ? "solidSuccess"
                                : "solidAccent"
                          }
                          className="text-xs font-semibold"
                        >
                          {theme.shortTitle}
                        </Badge>
                        <span className="font-data text-xs font-semibold text-[#4E5563]">
                          {c.area} · {c.duracion_anios}a ({c.tipo === "Programa técnico" ? "Técnica" : "Univ."})
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-xl font-extrabold text-[#0E1117]">
                        {c.nombre}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF7F0] px-3 py-1 text-xs font-bold text-[#0F5936]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{market.senialCorta2030}</span>
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 divide-y divide-[#E2DBD0] md:grid-cols-3 md:divide-x md:divide-y-0">
                  {market.senialesDemanda.map((sig) => (
                    <div key={sig.eje} className="pt-3 md:px-4 md:pt-0 md:first:pl-0">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                        {sig.eje}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                        {sig.resumen}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#E2DBD0] pt-4 md:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                      <Bot className="h-3.5 w-3.5 text-[#0E1117]" aria-hidden="true" />
                      <span>Tareas que automatiza o acelera la IA</span>
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#4E5563]">
                      {ruta.radarIa.automatiza.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:border-l md:border-[#E2DBD0] md:pl-5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Habilidades humanas que ganan valor</span>
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#14181F]">
                      {ruta.radarIa.habilidadesHumanas.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DBD0] pt-4">
                  <div className="flex max-w-2xl items-start gap-2 text-xs leading-relaxed text-[#78350F]">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="text-[#92400E]">Ten en cuenta:</strong>{" "}
                      {market.alertaHonesta}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenRoute(ruta)}
                    className="shrink-0"
                  >
                    <span>Ver ficha y reto 7 días</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex items-start gap-2 text-xs text-[#4E5563]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
          <span>
            Las 3 rutas provienen del catálogo base de 40 carreras. Fuentes de referencia de las señales 2030: {signalSources}.
          </span>
        </div>
      </div>
    </div>
  );
}
