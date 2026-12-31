"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/types/catalog";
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
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";
import { Button } from "@/components/ui/button";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";
import { CareerSpiderChart } from "@/features/catalog/CareerSpiderChart";
import {
  CareerResourcesPanel,
  type ResourceTab,
} from "@/features/catalog/CareerResourcesPanel";

interface CatalogCareerDetailProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  onStartGuided: () => void;
  onEstimateFamilyCost?: () => void;
  onClose?: () => void;
  initialTab?: "resumen" | "mapa" | "recursos" | "compartir";
  initialResourceTab?: ResourceTab;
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

export function CatalogCareerDetail({
  item,
  isComparing,
  onToggleCompare,
  onStartGuided,
  onEstimateFamilyCost,
  onClose,
  initialTab = "resumen",
  initialResourceTab = "plataformas",
}: CatalogCareerDetailProps) {
  const [tab, setTab] = useState<"resumen" | "mapa" | "recursos" | "compartir">(
    initialTab
  );
  const [exportingPdf, setExportingPdf] = useState(false);
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  function handleAskRumbo() {
    onClose?.();
    dispatchAskCareer({
      careerId: c.id,
      careerName: c.nombre,
      careerArea: c.area,
    });
  }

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
      toast.success("Resumen copiado. Pégalo donde quieras.");
    } catch {
      toast.error("No se pudo copiar. Prueba con el botón de WhatsApp.");
    }
  }

  return (
    <div
      aria-label={`Detalle completo de ${c.nombre}`}
      className="overflow-hidden rounded-[20px] border border-[#E4E4E7] bg-white"
    >
      {/* Cabecera compacta coloreada edge-to-edge */}
      <div className={`${theme.headerBg} px-5 py-4 text-white sm:px-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 pr-14">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
              <CareerAreaIcon area={c.area} className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-white/80">
                {c.area} · {c.tipo}
              </p>
              <h3 className="text-xl font-extrabold leading-tight text-white sm:text-2xl">
                {c.nombre}
              </h3>
            </div>
          </div>

          <Link
            href={`/carreras/${c.id}`}
            onClick={() => onClose?.()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-white/25"
          >
            <span>Abrir página completa</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* 4 KPIs compactos en una sola franja */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Duración</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {c.duracion_anios} años
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pensión</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {cost.hasPublic
                ? `Estatal o priv. hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}*`
                : cost.chipText}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/80">
              <span>Ingreso inicial</span>
              <SalaryRefHint tone="dark" />
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {salary.label}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <TrendingUp className="h-3.5 w-3.5 text-[#8FE0B7]" aria-hidden="true" />
              <span>Demanda 2030</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold text-[#8FE0B7]">
              {market.senialCorta2030}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 sm:p-5">
        <div
          role="tablist"
          aria-label="Secciones de la ficha"
          className="flex flex-wrap gap-1 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-1"
        >
          {(
            [
              ["resumen", "Resumen"],
              ["mapa", "Mapa y perfil"],
              ["recursos", "Recursos y becas"],
              ["compartir", "Compartir"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`min-h-10 cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-bold transition-colors ${
                tab === id
                  ? "bg-[#0E1117] text-white"
                  : "text-[#4E5563] hover:text-[#0E1117]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "resumen" && (
          <div className="mt-4 space-y-4">
            {onEstimateFamilyCost && <button type="button" onClick={onEstimateFamilyCost} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#216747] px-4 font-bold text-white hover:bg-[#0F5936]"><Wallet className="h-4 w-4" aria-hidden="true" /> Estimar costo familiar</button>}
            <section className="border-b border-[#E4E4E7] pb-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                Un día real
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
              </p>
              <p className="mt-2.5 text-xs text-[#4E5563]">
                <strong className="text-[#0E1117]">Mientras estudias:</strong>{" "}
                {market.oportunidadesEstudiando}
              </p>
            </section>
            <section className="border-b border-[#E4E4E7] pb-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                Dónde podrías trabajar
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.salidas_laborales.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1 text-xs font-bold text-[#14181F]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
            <section className="text-sm text-[#4E5563]">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                ¿Y la inteligencia artificial?
              </h4>
              <p className="mt-1">
                <strong className="text-[#0E1117]">{getAiLabel(item.nivelTransformacion)}.</strong>{" "}
                Automatiza: {item.automatiza.slice(0, 2).join(", ")}. Ventaja humana:{" "}
                {item.habilidadesHumanas.slice(0, 2).join(", ")}.
              </p>
            </section>
            {cost.hasPublic && (
              <p className="text-xs text-[#4E5563]">
                *En universidad o instituto público no hay pensión mensual, pero sí pueden existir costos de postulación, matrícula, materiales y traslado.
              </p>
            )}
            <div className="rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] p-3 text-sm leading-snug text-[#78350F]">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
                <span>
                  <strong className="text-[#92400E]">Ten en cuenta:</strong> {market.alertaHonesta}
                </span>
              </p>
            </div>
          </div>
        )}

        {tab === "mapa" && (
          <div className="mt-4 space-y-3.5">
            <CareerSpiderChart
              item={item}
              accentHex={theme.hex}
              layout="split"
            />
            <section className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/75 p-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
                Competencias y cursos base
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm font-medium text-[#14181F]">
                {market.competenciasClave.slice(0, 3).map((comp) => (
                  <li key={comp} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
                    <span>{comp}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#E4E4E7] pt-2.5 text-xs text-[#4E5563]">
                <strong className="text-[#14181F]">Colegio:</strong>{" "}
                {c.cursos_relacionados.join(", ")} ·{" "}
                <strong className="text-[#14181F]">Requisitos:</strong> {c.requisitos}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#0F5936]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Verifica el licenciamiento en MINEDU / SUNEDU antes de pagar matrícula.
              </p>
            </section>
          </div>
        )}

        {tab === "recursos" && (
          <div className="mt-4">
            <CareerResourcesPanel
              area={c.area}
              tipo={c.tipo}
              microRetoTitulo={item.microRetoTitulo}
              microRetoDuracion={item.microRetoDuracion}
              initialTab={initialResourceTab}
            />
          </div>
        )}

        {tab === "compartir" && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <a
              href={buildCareerWhatsappUrl(item)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#157A4B] px-4 py-2 text-sm font-extrabold text-white transition-colors hover:bg-[#0F5936]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Enviar por WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4D4D8] bg-white px-4 py-2 text-sm font-extrabold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#F4F4F5]"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copiar resumen</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4D4D8] bg-white px-4 py-2 text-sm font-extrabold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#F4F4F5] disabled:opacity-60 sm:col-span-2"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exportingPdf ? "Generando..." : "Descargar PDF"}</span>
            </button>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2 border-t border-[#E4E4E7] pt-4 sm:flex-row">
          <button
            type="button"
            onClick={handleAskRumbo}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-b-[3px] border-[#090C11] bg-[#0E1117] px-4 py-2 text-sm font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-[#1F2937] active:translate-y-[1px]"
          >
            <MessageCircle className="h-4 w-4 text-[#F28C63]" aria-hidden="true" />
            <span>Preguntar al Asistente IA</span>
          </button>
          <button
            type="button"
            aria-pressed={isComparing}
            onClick={() => onToggleCompare(c.id)}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-extrabold transition-colors ${
              isComparing
                ? "border-[#157A4B] bg-[#157A4B] text-white"
                : "border-[#D4D4D8] bg-white text-[#0E1117] hover:border-[#0E1117] hover:bg-[#F4F4F5]"
            }`}
          >
            {isComparing ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            <span>{isComparing ? "En comparador" : "Comparar"}</span>
          </button>
          <Button variant="primary" size="default" onClick={onStartGuided}>
            <span>Test vocacional</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
