"use client";

import React, { useMemo, useRef, useState } from "react";
import { domToPng } from "modern-screenshot";
import { toast } from "sonner";
import {
  Check,
  Copy,
  ExternalLink,
  ImageDown,
  Printer,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { OrientarResponse } from "@/lib/schemas";
import {
  RELOCATION_MONTHLY_REF,
  calculateCareerFamilyBudget,
  cityHasPublicRegionalUniversity,
  getDefaultFamilyBudgetOptions,
  type FamilyBudgetOptions,
} from "@/lib/family-budget";
import { getCareerCostInfo, getPlanTheme } from "@/lib/career-ui-meta";
import { FamilyCompareCareerBox } from "@/components/rumbo/FamilyCompareCareerBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FamilySimulatorProps {
  result: OrientarResponse;
  catalogItems?: CatalogExplorerItem[];
  budgetOptions?: FamilyBudgetOptions;
  onChangeBudgetOptions?: (next: FamilyBudgetOptions) => void;
  onShareAction?: () => void;
}

const QUICK_PARENT_CHIPS = ["técnica", "SUNEDU", "Beca 18", "cambiar", "dinero"];

export function FamilySimulator({
  result,
  catalogItems,
  budgetOptions: controlledOptions,
  onChangeBudgetOptions,
  onShareAction,
}: FamilySimulatorProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [internalOptions, setInternalOptions] = useState<FamilyBudgetOptions>(() =>
    getDefaultFamilyBudgetOptions(
      result.resumenPerfil.ciudad,
      result.resumenPerfil.presupuestoMensual,
      result.resumenPerfil.presupuestoConfirmado
    )
  );
  const options = controlledOptions ?? internalOptions;
  function updateOptions(patch: Partial<FamilyBudgetOptions>) {
    const next: FamilyBudgetOptions = { ...options, ...patch };
    if (next.hasBeca18) {
      next.requiresRelocation = false;
    }
    if (onChangeBudgetOptions) onChangeBudgetOptions(next);
    else setInternalOptions(next);
  }
  const [faqQuery, setFaqQuery] = useState<string>("");
  const [copiedWa, setCopiedWa] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);

  const hasLocalPublicUni = cityHasPublicRegionalUniversity(result.resumenPerfil.ciudad);
  const isOutsideLimaWithUni =
    hasLocalPublicUni && result.resumenPerfil.ciudad.toLowerCase() !== "lima";

  const modoFamilia = result.modoFamilia;

  const extraFaqs = useMemo(
    () => [
      {
        fraseComun:
          "¿Cómo verifico que la universidad o instituto esté licenciado por SUNEDU o MINEDU?",
        miedoProtector:
          "Temor a invertir años y dinero en una institución sin respaldo oficial.",
        respuestaConDatos:
          "Antes de pagar matrícula, busca el nombre exacto de la universidad en el portal oficial de SUNEDU (tuni.pe) o el registro de institutos licenciados del MINEDU.",
      },
      {
        fraseComun: "¿Cómo funciona Beca 18 o una carrera pública sin pensión mensual?",
        miedoProtector:
          "Sentir que el presupuesto en casa limita las opciones de estudio.",
        respuestaConDatos:
          "33 de las 40 carreras del catálogo existen en universidades o institutos públicos sin pensión mensual (considera admisión, matrícula y materiales). Además, Beca 18 de PRONABEC cubre estudios y manutención mensual según escala vigente (referencia estimada ~S/ 1,260/mes si migras).",
      },
    ],
    []
  );

  const filteredFaqs = useMemo(() => {
    const base = [...(modoFamilia?.traductorObjeciones ?? []), ...extraFaqs];
    const q = faqQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.fraseComun.toLowerCase().includes(q) ||
        item.miedoProtector.toLowerCase().includes(q) ||
        item.respuestaConDatos.toLowerCase().includes(q)
    );
  }, [modoFamilia, extraFaqs, faqQuery]);

  if (!modoFamilia) return null;

  async function handleCopyWhatsapp() {
    if (!modoFamilia) return;
    try {
      await navigator.clipboard.writeText(modoFamilia.mensajeWhatsapp);
      setCopiedWa(true);
      toast.success("Resumen copiado y listo para pegar en WhatsApp.");
      onShareAction?.();
      setTimeout(() => setCopiedWa(false), 2600);
    } catch {
      toast.error("No se pudo copiar automáticamente.");
    }
  }

  async function handleExportPng() {
    if (!sheetRef.current) return;
    setExportingPng(true);
    try {
      const dataUrl = await domToPng(sheetRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = "rumbo-guia-familia.png";
      link.href = dataUrl;
      link.click();
      toast.success("Guía familiar descargada como imagen PNG.");
      onShareAction?.();
    } catch {
      toast.error("No se pudo crear la imagen. Usa Imprimir / PDF.");
    } finally {
      setExportingPng(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Simulador interactivo de presupuesto familiar */}
      <Card className="no-print">
        <CardContent className="space-y-6 p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display flex items-center gap-2 text-2xl font-extrabold text-[#0E1117]">
                <SlidersHorizontal
                  className="h-6 w-6 text-[#0E1117]"
                  aria-hidden="true"
                />
                <span>Simulador de presupuesto en casa</span>
              </h3>
              <p className="mt-1 text-base text-[#4E5563]">
                Mueve los controles para ver pensión (10 meses/año), gastos locales o mudanza (12 meses/año) y el total estimado.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 rounded-2xl bg-[#F6F3EC] p-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="sim-budget-range"
                className="flex items-center justify-between text-base font-bold text-[#14181F]"
              >
                <span>Presupuesto mensual</span>
                <span className="font-data tabular-nums text-[#0F5936]">
                  S/ {options.monthlyBudget.toLocaleString("es-PE")}/mes
                </span>
              </label>
              <input
                id="sim-budget-range"
                type="range"
                min={0}
                max={2800}
                step={100}
                value={options.monthlyBudget}
                onChange={(e) => updateOptions({ monthlyBudget: Number(e.target.value) })}
                className="mt-3 h-2 w-full cursor-pointer accent-[#157A4B]"
              />
              <div className="font-data mt-1.5 flex justify-between text-sm tabular-nums text-[#4E5563]">
                <span>S/ 0</span>
                <span>S/ 1,400</span>
                <span>S/ 2,800</span>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-2.5 md:col-span-7 md:border-l md:border-[#E2DBD0] md:pl-5">
              <label
                htmlFor="sim-public-beca"
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[#14181F] sm:text-base"
              >
                <input
                  id="sim-public-beca"
                  type="checkbox"
                  checked={options.usePublicOrBeca}
                  disabled={options.hasBeca18}
                  onChange={(e) => updateOptions({ usePublicOrBeca: e.target.checked })}
                  className="h-5 w-5 shrink-0 rounded accent-[#157A4B]"
                />
                <span>
                  Priorizar <strong>opción pública sin pensión mensual</strong> cuando exista.
                </span>
              </label>

              <label
                htmlFor="sim-beca18"
                className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[#14181F] sm:text-base"
              >
                <input
                  id="sim-beca18"
                  type="checkbox"
                  checked={options.hasBeca18}
                  onChange={(e) => updateOptions({ hasBeca18: e.target.checked })}
                  className="h-5 w-5 shrink-0 rounded accent-[#0E1117]"
                />
                <span>
                  Evaluar escenario con <strong>Beca 18 PRONABEC</strong> (cubre pensión y manutención ref.).
                </span>
              </label>

              <label
                htmlFor="sim-relocation"
                className={`flex min-h-11 items-center gap-3 text-sm text-[#14181F] sm:text-base ${
                  options.hasBeca18 ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                }`}
              >
                <input
                  id="sim-relocation"
                  type="checkbox"
                  checked={options.requiresRelocation}
                  disabled={options.hasBeca18}
                  onChange={(e) => updateOptions({ requiresRelocation: e.target.checked })}
                  className="h-5 w-5 shrink-0 rounded accent-[#D94B1E]"
                />
                <span>
                  Incluir <strong>mudanza a otra ciudad</strong> (
                  <span className="font-data font-bold tabular-nums">
                    +S/ {RELOCATION_MONTHLY_REF.toLocaleString("es-PE")}/mes × 12 meses
                  </span>
                  ).
                </span>
              </label>

              {options.hasBeca18 && (
                <p className="text-xs font-semibold text-[#0F5936]">
                  Con Beca 18 no se duplica costo de mudanza porque incluye manutención referencial.
                </p>
              )}
              {isOutsideLimaWithUni && !options.hasBeca18 && (
                <p className="text-xs text-[#4E5563]">
                  <strong>{result.resumenPerfil.ciudad}</strong> cuenta con universidad pública local; activa mudanza solo si planean trasladarse.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {result.rutas.map((r) => {
              const c = r.datosOficialesCsv;
              const theme = getPlanTheme(r.rol);
              const budget = calculateCareerFamilyBudget(c, options);

              return (
                <div
                  key={r.carreraId}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          theme.key === "A"
                            ? "solidBrand"
                            : theme.key === "B"
                              ? "solidSuccess"
                              : "solidAccent"
                        }
                      >
                        {theme.shortTitle}
                      </Badge>
                      <span className="text-sm font-semibold tabular-nums text-[#4E5563]">
                        {c.duracion_anios} años
                      </span>
                    </div>

                    <p className="mt-3 text-base font-extrabold text-[#14181F]">
                      {c.nombre}
                    </p>

                    <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#0E1117]">
                      S/ {budget.totalMonthly.toLocaleString("es-PE")}/mes
                    </p>

                    <p
                      className={`mt-1 text-sm font-bold ${
                        budget.fitsBudget ? "text-[#0F5936]" : "text-[#8F2A09]"
                      }`}
                    >
                      {options.hasBeca18
                        ? "Cubierto referencialmente por Beca 18"
                        : budget.fitsBudget
                          ? "Calza con tu presupuesto"
                          : "Conviene evaluar beca o opción pública"}
                    </p>

                    <dl className="mt-3 space-y-1 border-t border-[#E2DBD0] pt-2.5 text-xs text-[#4E5563]">
                      <div className="flex justify-between gap-2">
                        <dt>Pensión ({budget.tuitionLabel}):</dt>
                        <dd className="font-bold tabular-nums text-[#14181F]">
                          S/ {budget.monthlyTuition.toLocaleString("es-PE")}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>
                          {options.requiresRelocation && !options.hasBeca18
                            ? "Mudanza (12m/año):"
                            : options.hasBeca18
                              ? "Manutención Beca 18:"
                              : "Gastos locales (10m/año):"}
                        </dt>
                        <dd className="font-bold tabular-nums text-[#14181F]">
                          S/ {budget.monthlyLiving.toLocaleString("es-PE")}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="mt-3 border-t border-[#E2DBD0] pt-2.5 text-sm tabular-nums text-[#4E5563]">
                    Total estimado ({c.duracion_anios} años):{" "}
                    <strong className="text-[#14181F]">
                      S/ {budget.totalCareerEstimate.toLocaleString("es-PE")}
                    </strong>
                  </p>
                </div>
              );
            })}
          </div>
          {!options.usePublicOrBeca &&
            !options.hasBeca18 &&
            result.rutas.some(
              (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
            ) && (
              <p className="rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] px-4 py-2.5 text-xs leading-relaxed text-[#4E5563]">
                <strong>Nota de transparencia:</strong> al desactivar la opción pública en carreras que sí la ofrecen, estimamos el 50% del tope privado del catálogo como escala intermedia orientativa. Confirma la pensión exacta en cada institución.
              </p>
            )}
        </CardContent>
      </Card>

      {catalogItems && catalogItems.length > 0 && (
        <FamilyCompareCareerBox
          rutas={result.rutas}
          catalogItems={catalogItems}
          budgetOptions={options}
          ejesDominantes={result.resumenPerfil.ejesDominantes}
        />
      )}

      {/* Hoja exportable / imprimible para conversar en casa */}
      <Card ref={sheetRef} className="print-only-clean">
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DBD0] pb-5">
            <div>
              <h3 className="text-2xl font-extrabold text-[#14181F]">
                Guía de 1 página para conversar en casa
              </h3>
              <p className="mt-1 text-base text-[#4E5563]">
                Compártela por WhatsApp o guárdala para leerla juntos con calma.
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2.5">
              <Button variant="success" size="sm" onClick={handleCopyWhatsapp}>
                {copiedWa ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedWa ? "Copiado" : "WhatsApp"}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={exportingPng}
                onClick={handleExportPng}
              >
                <ImageDown className="h-4 w-4" aria-hidden="true" />
                <span>{exportingPng ? "Creando imagen..." : "Guardar PNG"}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onShareAction?.();
                  window.print();
                }}
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </Button>
            </div>
          </div>

          <p className="text-base leading-relaxed text-[#14181F]">
            {modoFamilia.resumenPadres}
          </p>

          <div className="overflow-x-auto rounded-2xl border border-[#E2DBD0]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="bg-[#F6F3EC] text-[#4E5563]">
                <tr>
                  <th className="px-4 py-3 font-bold">Opción</th>
                  <th className="px-4 py-3 font-bold">Duración</th>
                  <th className="px-4 py-3 font-bold">Costo mensual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DBD0]">
                {result.rutas.map((r) => {
                  const cost = getCareerCostInfo(
                    r.datosOficialesCsv.pension_mensual_min_soles_ref,
                    r.datosOficialesCsv.pension_mensual_max_soles_ref
                  );
                  return (
                    <tr key={r.carreraId}>
                      <td className="px-4 py-3 font-bold text-[#14181F]">
                        {r.datosOficialesCsv.nombre}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#14181F]">
                        {r.datosOficialesCsv.duracion_anios} años
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#4E5563]">
                        {cost.tableText}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-[#F6F3EC] p-5 text-base leading-relaxed text-[#14181F]">
            <strong>Gastos reales a considerar:</strong> {modoFamilia.alertaCostosOcultos}
          </div>

          <div className="rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-5 space-y-2.5">
            <p className="text-sm font-extrabold uppercase tracking-wider text-[#0F5936]">
              Guía rápida: Beca 18 y verificación oficial
            </p>
            <ul className="space-y-1 text-sm text-[#14181F]">
              <li>• <strong>Clasificación SISFOH:</strong> pobreza o pobreza extrema (o modalidad priorizada PRONABEC).</li>
              <li>• <strong>Alto rendimiento:</strong> acreditar tercio superior en secundaria según convocatoria vigente.</li>
              <li>• <strong>Examen Nacional:</strong> rendir y aprobar la etapa de preselección de PRONABEC.</li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href="https://www.pronabec.gob.pe/beca-18/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#157A4B]/35 bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#0F5936] hover:bg-[#EAF7F0]"
              >
                <span>Beca 18 (PRONABEC)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://www.tuni.pe/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#0E1117] hover:bg-[#EFEAE0]"
              >
                <span>TUNI.PE (SUNEDU)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 text-xs font-bold text-[#0E1117] hover:bg-[#EFEAE0]"
              >
                <span>Institutos licenciados (MINEDU)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Acordeones colapsados por defecto para lectura sin saturación */}
          <Accordion type="multiple" defaultValue={[]} className="space-y-3">
            <AccordionItem value="dinamica">
              <AccordionTrigger>
                Dinámica de 15 minutos: Miedos vs. Sueños
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {modoFamilia.dinamica15Min.map((d) => (
                    <div key={d.paso} className="rounded-xl bg-[#F6F3EC] p-4">
                      <p className="font-bold text-[#0E1117]">{d.titulo}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                        {d.instruccion}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="dudas">
              <AccordionTrigger>
                Preguntas frecuentes para padres y madres
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="no-print space-y-3">
                  <div className="relative">
                    <label htmlFor="parent-faq-search" className="sr-only">
                      Buscar preguntas frecuentes para familias
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#4E5563]"
                      aria-hidden="true"
                    />
                    <input
                      id="parent-faq-search"
                      type="text"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="Busca una duda (ej. técnica, SUNEDU, Beca 18)..."
                      className="min-h-12 w-full rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] py-2.5 pr-4 pl-11 text-base text-[#14181F] focus:border-[#0E1117] focus:bg-[#FDFBF7] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_PARENT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setFaqQuery(faqQuery === chip ? "" : chip)}
                        className={`min-h-10 cursor-pointer rounded-full px-3.5 py-1 text-sm font-bold transition-colors ${
                          faqQuery === chip
                            ? "bg-[#0E1117] text-white"
                            : "bg-[#EFEAE0] text-[#4E5563] hover:text-[#14181F]"
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredFaqs.map((o) => (
                    <div key={o.fraseComun} className="rounded-2xl bg-[#F6F3EC] p-4">
                      <p className="text-base font-bold text-[#14181F]">{o.fraseComun}</p>
                      <p className="mt-1.5 text-sm text-[#4E5563]">
                        <strong>Qué suele preocupar detrás:</strong> {o.miedoProtector}
                      </p>
                      <p className="mt-1.5 text-base font-medium text-[#0F5936]">
                        {o.respuestaConDatos}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="acuerdo">
              <AccordionTrigger>
                Acuerdo de revisión temprana y preguntas para entrevistas
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="rounded-xl bg-[#EAF7F0] p-4 text-base text-[#14181F]">
                  <p className="font-bold text-[#0F5936]">
                    Acuerdo sin culpa al terminar el 1.er o 2.° ciclo
                  </p>
                  <p className="mt-1.5 leading-relaxed">{modoFamilia.clausulaRevision}</p>
                </div>

                <div>
                  <p className="font-bold text-[#14181F]">
                    5 preguntas útiles para conversar con 2 personas que ya trabajen en el rubro:
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-base text-[#4E5563]">
                    {modoFamilia.preguntasEntrevista.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
