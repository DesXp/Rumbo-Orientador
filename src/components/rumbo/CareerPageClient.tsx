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
import { RumboAtmosphere } from "@/components/rumbo/RumboAtmosphere";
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
    <div className="min-h-screen bg-[#F6F3EC]">
      <header className="sticky top-0 z-30 border-b border-[#E2DBD0] bg-[#F6F3EC]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link
            href="/?vista=catalogo"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3.5 py-1.5 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>

          <Link
            href={hasSavedRoutes ? "/?vista=resultados" : "/?vista=orientador"}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#D94B1E] px-4 py-1.5 text-sm font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#B83B12]"
          >
            <span>{hasSavedRoutes ? "Ver mis 3 rutas" : "Hacer test vocacional"}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        {/* Cabecera Obsidian Editorial */}
        <section className="relative overflow-hidden rounded-[24px] bg-[#0E1117] p-6 text-[#FDFBF7] sm:p-8">
          <RumboAtmosphere variant="obsidian" />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-[#FDFBF7]">
                <CareerAreaIcon area={c.area} className="h-6 w-6" />
              </span>
              <div>
                <p className="font-data flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D6D0C4]">
                  <span className={`h-2 w-2 rounded-full ${theme.dotColor}`} aria-hidden="true" />
                  <span>
                    {c.area} · {c.tipo} · {c.id}
                  </span>
                </p>
                <h1 className="mt-1.5 font-display text-3xl font-extrabold leading-[1.08] text-[#FDFBF7] sm:text-5xl">
                  {c.nombre}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/?vista=conversar&carrera=${c.id}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#D94B1E] px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#B83B12]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preguntar sobre esta carrera</span>
              </Link>
              <a
                href={buildCareerWhatsappUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#157A4B] px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] transition-colors hover:bg-[#0F5936]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] hover:bg-white/20"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportingPdf}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-extrabold text-[#FDFBF7] hover:bg-white/20 disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{exportingPdf ? "Generando..." : "PDF"}</span>
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-2 gap-4 divide-x divide-white/12 border-t border-white/12 pt-5 sm:grid-cols-4">
            <div className="pr-3">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#D6D0C4]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Duración</span>
              </span>
              <p className="font-data mt-1 text-lg font-bold text-[#FDFBF7]">
                {c.duracion_anios} años
              </p>
            </div>
            <div className="px-3">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#D6D0C4]">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pensión ref.</span>
              </span>
              <p className="font-data mt-1 text-base font-bold text-[#FDFBF7]">
                {cost.hasPublic ? "Pública S/ 0*" : cost.chipText}
              </p>
            </div>
            <div className="px-3">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6D0C4]">
                <span>Ingreso inicial</span>
                <SalaryRefHint tone="dark" />
              </span>
              <p className="font-data mt-1 text-base font-bold text-[#FDFBF7]">
                {salary.label}
              </p>
            </div>
            <div className="pl-3">
              <span className="flex items-center gap-1 text-xs font-semibold text-[#D6D0C4]">
                <TrendingUp className="h-3.5 w-3.5 text-[#8FE0B7]" aria-hidden="true" />
                <span>Demanda 2030</span>
              </span>
              <p className="mt-1 text-sm font-extrabold text-[#8FE0B7]">
                {market.senialCorta2030}
              </p>
            </div>
          </div>

          {cost.hasPublic && (
            <p className="relative z-10 mt-3 text-xs text-[#C2BCB0]">
              *En institución pública no hay pensión mensual; considera admisión, matrícula, materiales y traslado. {cost.privateDetail}.
            </p>
          )}
        </section>

        {/* Split-Sticky Editorial Spread */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Columna narrativa izquierda con separadores hairline */}
          <div className="space-y-8 lg:col-span-7">
            <section className="divide-y divide-[#E2DBD0] rounded-[22px] border border-[#E2DBD0] bg-[#FDFBF7] px-6 py-2">
              <div className="py-5">
                <h2 className="font-display text-xl font-extrabold text-[#0E1117]">
                  Un día real y dónde trabajarías
                </h2>
                <p className="mt-2 text-base leading-relaxed text-[#4E5563]">
                  {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
                </p>
                <p className="mt-3 text-sm text-[#4E5563]">
                  <strong className="text-[#0E1117]">Mientras estudias:</strong>{" "}
                  {market.oportunidadesEstudiando}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {c.salidas_laborales.map((s) => (
                    <span
                      key={s}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${theme.badgeSoft}`}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-5">
                <h2 className="font-display text-xl font-extrabold text-[#0E1117]">
                  Proyección y modalidad laboral
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                      <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Independencia</span>
                    </span>
                    <p className="mt-1 text-sm font-bold text-[#0E1117]">
                      {market.nivelIndependencia.nivel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                      {market.nivelIndependencia.resumen}
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-[#E2DBD0] sm:pl-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                      <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Exterior / remoto</span>
                    </span>
                    <p className="mt-1 text-sm font-bold text-[#0E1117]">
                      {market.proyeccionExterior.nivel.split(" ")[0]}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                      {market.proyeccionExterior.resumen}
                    </p>
                  </div>
                </div>
              </div>

              <div className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-1.5 font-display text-xl font-extrabold text-[#0E1117]">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                    <span>Impacto de la IA</span>
                  </h2>
                  <span className="rounded-full bg-[#EFEAE0] px-3 py-1 text-xs font-bold text-[#0E1117]">
                    {getAiLabel(item.nivelTransformacion)}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                      Se automatiza
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[#4E5563]">
                      {item.automatiza.slice(0, 2).map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="sm:border-l sm:border-[#E2DBD0] sm:pl-5">
                    <p className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ventaja humana</span>
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[#14181F]">
                      {item.habilidadesHumanas.slice(0, 2).map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="py-5">
                <h2 className="font-display text-xl font-extrabold text-[#0E1117]">
                  Qué pide y requisitos
                </h2>
                <ul className="mt-3 space-y-1.5 text-sm font-medium text-[#14181F]">
                  {market.competenciasClave.slice(0, 3).map((comp) => (
                    <li key={comp} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-[#4E5563]">
                  <strong className="text-[#0E1117]">Cursos del colegio que ayudan:</strong>{" "}
                  {c.cursos_relacionados.join(", ")}
                </p>
                <p className="mt-1.5 text-xs text-[#4E5563]">
                  <strong className="text-[#0E1117]">Requisitos base:</strong> {c.requisitos}
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5936]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Verifica el licenciamiento en MINEDU / SUNEDU.</span>
                </p>
              </div>
            </section>

            <CareerResourcesPanel
              area={c.area}
              tipo={c.tipo}
              microRetoTitulo={item.microRetoTitulo}
              microRetoDuracion={item.microRetoDuracion}
            />
          </div>

          {/* Artefacto visual sticky a la derecha */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <CareerSpiderChart item={item} accentHex={theme.hex} />

            <CareerDiscoverySidebar
              career={c}
              competenciasClave={market.competenciasClave}
              related={related}
            />

            <div className="rounded-2xl border border-[#D97706]/30 bg-[#FFFBEB] p-4 text-sm leading-snug text-[#78350F]">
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
