"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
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
import { Toaster, toast } from "sonner";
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
import { useRumboSession } from "@/hooks/useRumboSession";
import { CareerAreaIcon } from "@/features/shared/CareerAreaIcon";
import { SalaryRefHint } from "@/features/catalog/SalaryRefHint";
import { CareerSpiderChart } from "@/features/catalog/CareerSpiderChart";
import { CareerResourcesPanel } from "@/features/catalog/CareerResourcesPanel";
import { CareerDiscoverySidebar } from "@/features/catalog/CareerDiscoverySidebar";
import { RumboAtmosphere } from "@/features/shared/RumboAtmosphere";
import {
  SiteNavbar,
  type LandingSectionId,
  type ViewMode,
} from "@/features/shell/SiteNavbar";
import { SiteFooter } from "@/features/shell/SiteFooter";
import type { RelatedCareerItem } from "@/lib/related-careers";

const RecoverSessionDialog = dynamic(
  () =>
    import("@/features/session/RecoverSessionDialog").then(
      (mod) => mod.RecoverSessionDialog
    ),
  { ssr: false }
);

interface CareerPageClientProps {
  item: CatalogExplorerItem;
  related?: RelatedCareerItem[];
  totalCareers?: number;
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

export function CareerPageClient({
  item,
  related = [],
  totalCareers = 40,
}: CareerPageClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [recoverOpen, setRecoverOpen] = useState(false);

  const {
    result,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  } = useRumboSession();

  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  function handleNavigate(mode: ViewMode) {
    switch (mode) {
      case "catalog":
        router.push("/?vista=catalogo");
        break;
      case "focus":
        router.push("/?vista=orientador");
        break;
      case "families":
        router.push("/?vista=familias");
        break;
      case "chat":
        router.push(`/?vista=conversar&carrera=${c.id}`);
        break;
      case "results":
        router.push("/?vista=resultados");
        break;
      default:
        router.push("/");
    }
  }

  function handleJumpToSection(sectionId: LandingSectionId) {
    if (sectionId === "para-familias") {
      router.push("/?vista=familias");
      return;
    }
    const target =
      sectionId === "evidencia" ? "preguntas-frecuentes" : sectionId;
    router.push(target === "inicio" ? "/" : `/#${target}`);
  }

  async function handleImportChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file) return;
    await importSessionJson(file, () => router.push("/?vista=resultados"));
  }

  function handleClearSession() {
    clearSession();
    toast.success("Avance local borrado de esta PC.");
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
      toast.success("Resumen copiado.");
    } catch {
      toast.error("No se pudo copiar. Prueba con WhatsApp.");
    }
  }

  const pensionLabel = cost.hasPublic
    ? `Estatal o priv. hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}*`
    : cost.chipText;

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#14181F]">
      <Toaster position="bottom-left" richColors closeButton />
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleImportChange}
        aria-label="Importar archivo de avance guardado"
        className="hidden"
      />

      <SiteNavbar
        viewMode="catalog"
        activeSection="inicio"
        totalCareers={totalCareers}
        hasResult={Boolean(result)}
        onNavigate={handleNavigate}
        onJumpToSection={handleJumpToSection}
        onOpenRecoverCode={() => setRecoverOpen(true)}
        onExportJson={exportSessionJson}
        onTriggerImport={() => fileInputRef.current?.click()}
        onClearSession={handleClearSession}
      />

      {recoverOpen && (
        <RecoverSessionDialog
          open={recoverOpen}
          onOpenChange={setRecoverOpen}
          onRecovered={(recovered) => {
            restoreSessionResult(recovered);
            router.push("/?vista=resultados");
          }}
        />
      )}

      <main className="mx-auto w-full flex-1 px-4 pt-6 pb-14 sm:px-6 lg:px-10 xl:px-14">
        {/* Navegación contextual de regreso */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/?vista=catalogo"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D4D4D8] bg-white px-4 py-1.5 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#F4F4F5]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Volver al catálogo</span>
          </Link>

          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4E5563] sm:text-sm">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: theme.hex }}
              aria-hidden="true"
            />
            <span>
              {c.area} · {c.tipo}
            </span>
          </span>
        </div>

        {/* Hero Obsidian Editorial a ancho completo */}
        <section className="relative overflow-hidden rounded-[24px] bg-[#0E1117] p-6 text-white sm:p-8 lg:p-10">
          <RumboAtmosphere variant="obsidian" />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <span
                className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-white/15 text-white sm:h-15 sm:w-15"
                style={{ backgroundColor: theme.hex }}
              >
                <CareerAreaIcon area={c.area} className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <div>
                <p className="font-data text-xs font-bold uppercase tracking-wider text-[#D4D4D8] sm:text-sm">
                  {c.area} · {c.tipo} · {c.id}
                </p>
                <h1 className="mt-1.5 text-3xl font-extrabold leading-[1.06] tracking-[-0.025em] text-white sm:text-5xl">
                  {c.nombre}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link href={`/?vista=familias&carrera=${c.id}#presupuesto-familiar`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20">
                <Wallet className="h-4 w-4" aria-hidden="true" /> Estimar costo familiar
              </Link>
              <Link
                href={`/?vista=conversar&carrera=${c.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D94B1E] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#B83B12]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Asistente IA</span>
              </Link>
              <a
                href={buildCareerWhatsappUrl(item)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#059669] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#047857]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copiar</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportingPdf}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{exportingPdf ? "Generando..." : "PDF"}</span>
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-1 gap-5 border-t border-white/12 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/12">
            <div className="lg:pr-6">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C7CDD6]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>Duración</span>
              </span>
              <p className="font-data mt-1.5 text-2xl font-extrabold text-white">
                {c.duracion_anios} años
              </p>
            </div>
            <div className="lg:px-6">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C7CDD6]">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                <span>Pensión referencial</span>
              </span>
              <p className="font-data mt-1.5 text-lg font-extrabold text-white">
                {pensionLabel}
              </p>
            </div>
            <div className="lg:px-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C7CDD6]">
                <span>Ingreso inicial (ref.)</span>
                <SalaryRefHint tone="dark" />
              </span>
              <p className="font-data mt-1.5 text-lg font-extrabold text-white">
                {salary.label}
              </p>
            </div>
            <div className="lg:pl-6">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C7CDD6]">
                <TrendingUp className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span>Demanda 2030</span>
              </span>
              <p className="mt-1.5 text-lg font-extrabold text-[#34D399]">
                {market.senialCorta2030}
              </p>
            </div>
          </div>

          {cost.hasPublic && (
            <p className="relative z-10 mt-4 text-xs leading-relaxed text-[#C7CDD6] sm:text-sm">
              *En institución estatal no hay pensión mensual; considera admisión, matrícula, materiales y traslado. {cost.privateDetail}.
            </p>
          )}
        </section>

        {/* Spread editorial amplio en 2 columnas sobre blanco puro */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Columna principal (7 cols) */}
          <div className="space-y-8 lg:col-span-7">
            <section className="divide-y divide-[#E4E4E7] rounded-[24px] border border-[#E4E4E7] bg-white px-6 py-2 sm:px-8">
              <div className="py-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0E1117]">
                  Un día real y dónde trabajarías
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4E5563]">
                  {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#4E5563] sm:text-[15px]">
                  <strong className="text-[#0E1117]">Mientras estudias:</strong>{" "}
                  {market.oportunidadesEstudiando}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {c.salidas_laborales.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-1.5 text-sm font-bold text-[#14181F]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0E1117]">
                  Proyección y modalidad laboral
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                      <Briefcase className="h-4 w-4 text-[#0E1117]" aria-hidden="true" />
                      <span>Independencia</span>
                    </span>
                    <p className="mt-2 text-lg font-extrabold text-[#0E1117]">
                      {market.nivelIndependencia.nivel}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                      {market.nivelIndependencia.resumen}
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-[#E4E4E7] sm:pl-6">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                      <Globe2 className="h-4 w-4 text-[#0E1117]" aria-hidden="true" />
                      <span>Exterior / remoto</span>
                    </span>
                    <p className="mt-2 text-lg font-extrabold text-[#0E1117]">
                      {market.proyeccionExterior.nivel.split(" ")[0]}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                      {market.proyeccionExterior.resumen}
                    </p>
                  </div>
                </div>
              </div>

              <div className="py-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#0E1117]">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                    <span>Impacto de la IA</span>
                  </h2>
                  <span className="rounded-full border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-1 text-xs font-extrabold text-[#0E1117] sm:text-sm">
                    {getAiLabel(item.nivelTransformacion)}
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                      Se automatiza
                    </p>
                    <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4E5563] sm:text-[15px]">
                      {item.automatiza.slice(0, 2).map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="sm:border-l sm:border-[#E4E4E7] sm:pl-6">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Ventaja humana</span>
                    </p>
                    <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#14181F] sm:text-[15px]">
                      {item.habilidadesHumanas.slice(0, 2).map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="py-7">
                <h2 className="text-2xl font-extrabold tracking-tight text-[#0E1117]">
                  Qué pide y requisitos
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#14181F] sm:text-[15px]">
                  {market.competenciasClave.slice(0, 3).map((comp) => (
                    <li key={comp} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#157A4B]"
                        aria-hidden="true"
                      />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm leading-relaxed text-[#4E5563]">
                  <strong className="text-[#0E1117]">Cursos del colegio que ayudan:</strong>{" "}
                  {c.cursos_relacionados.join(", ")}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                  <strong className="text-[#0E1117]">Requisitos base:</strong>{" "}
                  {c.requisitos}
                </p>
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#0F5936]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Verifica siempre el licenciamiento vigente en MINEDU / SUNEDU.</span>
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

          {/* Columna derecha (5 cols): Radar amplio y legible + sidebar */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
            <CareerSpiderChart
              item={item}
              accentHex={theme.hex}
              layout="stacked"
            />

            <CareerDiscoverySidebar
              career={c}
              competenciasClave={market.competenciasClave}
              related={related}
            />

            <div className="rounded-2xl border border-[#D97706]/30 bg-[#FFFBEB] p-5 text-sm leading-relaxed text-[#78350F]">
              <p className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#92400E]">Ten en cuenta:</strong>{" "}
                  {market.alertaHonesta}
                </span>
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter
        onJumpToSection={handleJumpToSection}
        onOpenRecoverCode={() => setRecoverOpen(true)}
        onClearSession={handleClearSession}
      />
    </div>
  );
}
