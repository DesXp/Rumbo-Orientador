"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Globe2,
  MessageCircle,
  Send,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  buildCareerWhatsappText,
  buildCareerWhatsappUrl,
  downloadCareerSheetPdf,
} from "@/lib/career-sheet-export";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";
import { CareerSpiderChart } from "@/components/rumbo/CareerSpiderChart";
import { CareerResourcesPanel } from "@/components/rumbo/CareerResourcesPanel";
import { CareerDiscoverySidebar } from "@/components/rumbo/CareerDiscoverySidebar";
import type { RelatedCareerItem } from "@/lib/related-careers";

interface CareerPageClientProps {
  item: CatalogExplorerItem;
  related?: RelatedCareerItem[];
}

function getAiLabel(nivel: CatalogExplorerItem["nivelTransformacion"]): string {
  switch (nivel) {
    case "alta":
      return "Alta transformación con IA";
    case "media-alta":
      return "Transformación media-alta";
    case "media":
      return "Transformación moderada";
    default:
      return "Alta ventaja presencial";
  }
}

export function CareerPageClient({ item, related = [] }: CareerPageClientProps) {
  const [exportingPdf, setExportingPdf] = useState(false);
  const [hasSavedRoutes, setHasSavedRoutes] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("rumbo_vocacional_session_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as { result?: unknown };
        if (parsed && parsed.result) {
          setHasSavedRoutes(true);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  async function handleDownloadPdf() {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const filename = await downloadCareerSheetPdf(item);
      toast.success(`PDF descargado: ${filename}`);
    } catch {
      toast.error("No se pudo generar el PDF en este momento.");
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(buildCareerWhatsappText(item));
      toast.success("Resumen copiado.");
    } catch {
      toast.error("No se pudo copiar. Prueba con WhatsApp.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link
            href="/?vista=catalogo"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-sm font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>

          <Link
            href={hasSavedRoutes ? "/?vista=resultados" : "/?vista=orientador"}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#F25C1F] px-4 py-1.5 text-sm font-extrabold text-white transition-colors hover:bg-[#D94A12]"
          >
            <span>{hasSavedRoutes ? "Ver mis 3 rutas" : "Hacer test vocacional"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        {/* Cabecera principal */}
        <section
          className={`overflow-hidden rounded-[22px] ${theme.headerBg} p-5 text-white shadow-sm sm:p-7`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
                <CareerAreaIcon area={c.area} className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-white/80">
                  {c.area} · {c.tipo} · {c.id}
                </p>
                <h1 className="mt-1 text-2xl font-extrabold leading-tight text-white sm:text-4xl">
                  {c.nombre}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/?vista=conversar&carrera=${c.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#115E59]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#99F6E4]" aria-hidden="true" />
                <span>Preguntar sobre esta carrera</span>
              </Link>
              <a
                href={buildCareerWhatsappUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#15803D] px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#16A34A]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-white/25"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportingPdf}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/30 bg-white/12 px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{exportingPdf ? "Generando..." : "PDF"}</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Duración</span>
              </span>
              <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
                {c.duracion_anios} años
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pensión ref.</span>
              </span>
              <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
                {cost.hasPublic ? "Pública sin pensión*" : cost.chipText}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
                <span>Ingreso inicial</span>
                <SalaryRefHint tone="dark" />
              </span>
              <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
                {salary.label}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
                <TrendingUp className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                <span>Demanda 2030</span>
              </span>
              <p className="mt-0.5 text-sm font-extrabold text-[#86EFAC]">
                {market.senialCorta2030}
              </p>
            </div>
          </div>
          {cost.hasPublic && (
            <p className="mt-3 text-xs text-white/80">
              *En institución pública no hay pensión mensual; considera admisión, matrícula, materiales y traslado. {cost.privateDetail}.
            </p>
          )}
        </section>

        {/* Contenido principal en 2 columnas limpias */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Un día real y dónde trabajarías
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
              </p>
              <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-sm text-[#475569]">
                <strong className="text-[#0B1B3A]">Mientras estudias:</strong>{" "}
                {market.oportunidadesEstudiando}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.salidas_laborales.map((s) => (
                  <span
                    key={s}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${theme.badgeSoft}`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>

            <CareerSpiderChart item={item} accentHex={theme.hex} />

            <CareerResourcesPanel
              area={c.area}
              tipo={c.tipo}
              microRetoTitulo={item.microRetoTitulo}
              microRetoDuracion={item.microRetoDuracion}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <CareerDiscoverySidebar
              career={c}
              competenciasClave={market.competenciasClave}
              related={related}
            />

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Proyección y modalidad laboral
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1B3A]">
                    <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Independencia</span>
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-[#0B1B3A]">
                    {market.nivelIndependencia.nivel}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#475569]">
                    {market.nivelIndependencia.resumen}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1B3A]">
                    <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Exterior / remoto</span>
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-[#0B1B3A]">
                    {market.proyeccionExterior.nivel.split(" ")[0]}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-[#475569]">
                    {market.proyeccionExterior.resumen}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {market.senialesDemanda.slice(0, 2).map((sig) => (
                  <div
                    key={sig.eje}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-[#0B1B3A]">{sig.eje}</span>
                      <span className="font-semibold text-[#475569]">{sig.fuente}</span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#334155]">{sig.resumen}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>Impacto de la IA</span>
                </h2>
                <span className="rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-bold text-[#0B1B3A]">
                  {getAiLabel(item.nivelTransformacion)}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F8FAFC] p-3 text-xs">
                  <p className="font-bold text-[#475569]">Se automatiza:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-[#475569]">
                    {item.automatiza.slice(0, 2).map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#F0FDF4] p-3 text-xs">
                  <p className="flex items-center gap-1 font-bold text-[#15803D]">
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ventaja humana:</span>
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-[#14532D]">
                    {item.habilidadesHumanas.slice(0, 2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 text-sm text-[#334155]">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Qué pide y requisitos
              </h2>
              <ul className="mt-2.5 space-y-1.5 text-sm font-medium text-[#0F172A]">
                {market.competenciasClave.slice(0, 3).map((comp) => (
                  <li key={comp} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                    <span>{comp}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-xs text-[#475569]">
                <strong className="text-[#0F172A]">Cursos del colegio que ayudan:</strong>{" "}
                {c.cursos_relacionados.join(", ")}
              </p>
              <p className="mt-1.5 text-xs text-[#475569]">
                <strong className="text-[#0F172A]">Requisitos base:</strong> {c.requisitos}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verifica el licenciamiento en MINEDU / SUNEDU.</span>
              </p>
            </section>

            <div className="rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] p-4 text-sm leading-snug text-[#78350F]">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                <span>
                  <strong className="text-[#92400E]">Ten en cuenta:</strong> {market.alertaHonesta}
                </span>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
