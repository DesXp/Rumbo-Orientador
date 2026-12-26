"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  MapPin,
  Wallet,
} from "lucide-react";
import type { CareerCsvRow } from "@/lib/schemas";
import type { RelatedCareerItem } from "@/lib/related-careers";
import { getCareerCostInfo } from "@/lib/career-ui-meta";

interface CareerDiscoverySidebarProps {
  career: CareerCsvRow;
  competenciasClave: string[];
  related: RelatedCareerItem[];
}

const REGIONS = [
  { id: "lima", label: "Lima / Callao" },
  { id: "costa", label: "Costa" },
  { id: "sierra", label: "Sierra" },
  { id: "selva", label: "Selva" },
] as const;

const BUDGETS = [
  { id: "publica", label: "Solo pública", max: 0 },
  { id: "hasta800", label: "Hasta S/ 800", max: 800 },
  { id: "mas1500", label: "S/ 1,500+", max: 9999 },
] as const;

export function CareerDiscoverySidebar({
  career,
  competenciasClave,
  related,
}: CareerDiscoverySidebarProps) {
  const [region, setRegion] = useState<(typeof REGIONS)[number]["id"]>("lima");
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]["id"]>("publica");
  const [pulse, setPulse] = useState<"si" | "dudas" | "no" | null>(null);

  const selectedBudget = BUDGETS.find((b) => b.id === budget) ?? BUDGETS[0];
  const hasPublic = career.pension_mensual_min_soles_ref === 0;
  const fitsBudget =
    selectedBudget.max === 0
      ? hasPublic
      : career.pension_mensual_min_soles_ref <= selectedBudget.max;

  const publicAlternative = related.find(
    (r) => r.career.pension_mensual_min_soles_ref === 0
  );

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
              {curso}
            </span>
          ))}
          {career.intereses_afines.map((interes) => (
            <span
              key={interes}
              className="rounded-full bg-[#EEF2F8] px-2.5 py-1 text-xs font-bold text-[#334155]"
            >
              {interes}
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

      {/* 2. Filtro rápido por región y presupuesto en Perú */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          ¿Calza con tu región y presupuesto?
        </h2>

        <div className="mt-3 space-y-3">
          <div>
            <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#475569]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tu zona en Perú</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    region === r.id
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#0B1B3A]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#475569]">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Presupuesto mensual</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {BUDGETS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBudget(b.id)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                    budget === b.id
                      ? "border-[#0F766E] bg-[#0F766E] text-white"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#0F766E]"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#334155]">
          <p>
            {fitsBudget ? (
              <strong className="text-[#15803D]">
                Calza con este presupuesto:
              </strong>
            ) : (
              <strong className="text-[#B45309]">
                Fuera de este rango sin beca:
              </strong>
            )}{" "}
            {hasPublic
              ? "Tiene modalidad pública sin pensión mensual (considera admisión y materiales)."
              : `Solo aparece en modalidad privada desde S/ ${career.pension_mensual_min_soles_ref.toLocaleString("es-PE")}/mes; evalúa Beca 18.`}
          </p>
          {!fitsBudget && publicAlternative && (
            <p className="mt-1.5">
              Alternativa pública afín:{" "}
              <Link
                href={`/carreras/${publicAlternative.career.id}`}
                className="font-extrabold text-[#0B1B3A] underline hover:text-[#F25C1F]"
              >
                {publicAlternative.career.nombre}
              </Link>
              .
            </p>
          )}
          <p className="mt-1.5 text-[#475569]">
            {region === "lima"
              ? "En Lima y Callao hay amplia oferta presencial; verifica la sede exacta en TUNI.PE o MINEDU."
              : "Verifica primero si existe en tu región en TUNI.PE / MINEDU; mudarse a otra ciudad suma aprox. S/ 1,260/mes en vivienda y alimentación."}
          </p>
        </div>
      </section>

      {/* 3. Mini-check rápido para no quedarse estancado */}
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
              Buen inicio. Compárala con tus 3 rutas personalizadas (4–5 min) para ver si aparece otra aún más afín.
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
              Prueba 1 actividad gratuita en <strong>Recursos para explorar hoy</strong> o revisa abajo carreras parecidas.
            </p>
          </div>
        )}

        {pulse === "no" && related[0] && (
          <div className="mt-3 rounded-xl bg-[#FFFBEB] p-3 text-xs text-[#78350F]">
            <p>
              Normal descartar. Si te gusta parte de esta área, explora{" "}
              <Link
                href={`/carreras/${related[0].career.id}`}
                className="font-extrabold underline"
              >
                {related[0].career.nombre}
              </Link>{" "}
              o busca por tus gustos en el orientador.
            </p>
          </div>
        )}
      </section>

      {/* 4. Carreras relacionadas por habilidades y sector */}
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
          Opciones parecidas por habilidades, cursos o sector para que no te quedes con una sola idea.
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
