"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Lightbulb,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  CURIOSITY_TOPICS,
  type CuriosityTopic,
} from "@/lib/curiosity-topics";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface CuriosityExplorerProps {
  items: CatalogExplorerItem[];
  onOpenDetail: (item: CatalogExplorerItem) => void;
}

export function CuriosityExplorer({
  items,
  onOpenDetail,
}: CuriosityExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(CURIOSITY_TOPICS[0].id);
  const topic: CuriosityTopic =
    CURIOSITY_TOPICS.find((t) => t.id === selectedId) ?? CURIOSITY_TOPICS[0];

  const bridgeCareers = topic.careerIds
    .map((id) => items.find((item) => item.career.id === id))
    .filter((item): item is CatalogExplorerItem => Boolean(item));

  return (
    <div className="space-y-6">
      <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
          Explora desde un tema que te despierte curiosidad
        </p>
        <p className="mt-1 text-sm text-[#475569]">
          No necesitas saber el nombre de una carrera para empezar. Elige un tema y descubre qué puedes crear, qué carreras conectan y qué espacios reales existen en Perú.
        </p>

        <div
          role="tablist"
          aria-label="Temas de curiosidad"
          className="mt-4 flex flex-wrap gap-2"
        >
          {CURIOSITY_TOPICS.map((t) => {
            const active = t.id === topic.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(t.id)}
                className={`min-h-10 cursor-pointer rounded-xl border px-3.5 py-1.5 text-sm font-bold transition-colors ${
                  active
                    ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0B1B3A] hover:text-[#0B1B3A]"
                }`}
              >
                {t.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detalle del tema seleccionado */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
              {topic.subtitle}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#0B1B3A]">
              {topic.title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[#334155]">
              {topic.hook}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  <Building2 className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>En organizaciones</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  {topic.enOrganizaciones}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                  <Briefcase className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  <span>Por tu cuenta</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                  {topic.porTuCuenta}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-[#E2E8F0] pt-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Herramientas y bases que vas desarrollando
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#334155]">
                {topic.herramientasQueAprendes.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                <strong className="text-[#0B1B3A]">Caminos y especialidad:</strong>{" "}
                {topic.rutaPosgrado}
              </p>
            </div>
          </section>

          <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Espacios e instituciones reales para descubrir este mundo
            </h4>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {topic.ecosistemaPeru.map((entity) => (
                <a
                  key={entity.name}
                  href={entity.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-colors hover:border-[#0B1B3A] hover:bg-white"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0B1B3A] group-hover:text-[#F25C1F]">
                        {entity.name}
                      </span>
                      <ExternalLink
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475569] group-hover:text-[#F25C1F]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {entity.detail}
                    </p>
                  </div>
                </a>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] p-3.5 text-sm text-[#14532D]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
              <p>
                <strong>Para probar hoy gratis:</strong> {topic.ideaGratuita}
              </p>
            </div>
          </section>
        </div>

        {/* Columna derecha: carreras puente del catálogo */}
        <div className="lg:col-span-5">
          <section className="rounded-[20px] border border-[#E2E8F0] bg-white p-5">
            <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              <Compass className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
              <span>Carreras puente en el catálogo ({bridgeCareers.length})</span>
            </h4>
            <p className="mt-1 text-xs text-[#475569]">
              Rutas técnicas y universitarias desde las que puedes entrar a este campo.
            </p>

            <div className="mt-3.5 space-y-3">
              {bridgeCareers.map((item) => {
                const c = item.career;
                const cost = getCareerCostInfo(
                  c.pension_mensual_min_soles_ref,
                  c.pension_mensual_max_soles_ref
                );
                return (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/carreras/${c.id}`}
                          className="text-sm font-extrabold text-[#0B1B3A] hover:text-[#F25C1F]"
                        >
                          {c.nombre}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {c.tipo === "Programa técnico" ? "Técnica" : "Universitaria"} ·{" "}
                          {c.duracion_anios} años ·{" "}
                          {cost.hasPublic ? "Pública sin pensión" : cost.chipText}
                        </p>
                      </div>
                      <Link
                        href={`/carreras/${c.id}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#0B1B3A] ring-1 ring-[#CBD5E1] hover:ring-[#0B1B3A]"
                      >
                        <span>Ver página</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[#475569]">
                        {c.salidas_laborales.slice(0, 2).join(" · ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="shrink-0 cursor-pointer font-bold text-[#0F766E] hover:underline"
                      >
                        Vista rápida
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
