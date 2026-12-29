"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  ExternalLink,
  Layers,
  MessageCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import type { SimulationOutcome } from "@/lib/career-simulator";
import { getRouteDeepDive } from "@/lib/route-deep-dive";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatChip } from "@/components/rumbo/StatChip";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { ModularPathTimeline } from "@/components/rumbo/ModularPathTimeline";
import { InteractiveMicroChallenge } from "@/components/rumbo/InteractiveMicroChallenge";

interface RouteDetailDialogProps {
  ruta: RutaRecomendada | null;
  open: boolean;
  initialFocus?: "overview" | "challenge";
  onOpenChange: (open: boolean) => void;
  onChallengeTried?: (carreraId: string, outcome?: SimulationOutcome) => void;
}

export function RouteDetailDialog({
  ruta,
  open,
  initialFocus = "overview",
  onOpenChange,
  onChallengeTried,
}: RouteDetailDialogProps) {
  const challengeSectionRef = useRef<HTMLDivElement>(null);
  const [openSections, setOpenSections] = useState<string[]>(["dia"]);
  const rutaId = ruta?.carreraId ?? null;

  useEffect(() => {
    if (!open || !rutaId) return;
    if (initialFocus === "challenge") {
      setOpenSections(["ia"]);
      const timer = window.setTimeout(() => {
        challengeSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 240);
      return () => window.clearTimeout(timer);
    }
    setOpenSections(["dia"]);
  }, [open, initialFocus, rutaId]);

  if (!ruta) return null;

  const c = ruta.datosOficialesCsv;
  const theme = getPlanTheme(ruta.rol);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(ruta.carreraId);
  const isTech = c.tipo === "Programa técnico";
  const deepDive = getRouteDeepDive(ruta);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="space-y-6">
        {/* Encabezado limpio con color fijo del plan */}
        <div className="flex items-start gap-4">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}
          >
            <CareerAreaIcon area={c.area} className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <Badge
              variant={
                theme.key === "A"
                  ? "solidBrand"
                  : theme.key === "B"
                    ? "solidSuccess"
                    : "solidAccent"
              }
            >
              {theme.shortTitle} · {theme.subtitle}
            </Badge>
            <DialogTitle className="mt-2">{c.nombre}</DialogTitle>
            <DialogDescription>
              {c.area} · {isTech ? "Programa técnico" : "Carrera universitaria"}
            </DialogDescription>
          </div>
        </div>

        {/* 3 chips consistentes */}
        <div className="flex flex-wrap gap-2">
          <StatChip
            icon={<Clock className="h-4 w-4" aria-hidden="true" />}
            label={`${c.duracion_anios} años`}
            variant="brand"
          />
          <StatChip
            icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
            label={cost.chipText}
            variant={cost.hasPublic ? "success" : "neutral"}
          />
          <StatChip
            icon={<Briefcase className="h-4 w-4" aria-hidden="true" />}
            label={`Sueldo ref. ${salary.label}`}
            variant="neutral"
          />
        </div>

        {/* Por qué encaja */}
        <div className="rounded-2xl bg-[#F6F3EC] p-5">
          <h3 className="text-base font-extrabold text-[#0E1117]">
            ¿Por qué te sugerimos esta ruta?
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[#14181F]">
            {cleanUiCopy(ruta.porQueEncaja)}
          </p>
        </div>

        {/* Ruta Modular Escalonada interactiva (3 años -> empleo -> convalidación 5 años) */}
        {ruta.rutaModular.carreraRelacionadaNombre && (
          <ModularPathTimeline
            currentName={c.nombre}
            isTechnical={isTech}
            relatedName={ruta.rutaModular.carreraRelacionadaNombre}
            notaHonesta={cleanUiCopy(ruta.rutaModular.notaHonesta)}
            checklist={ruta.rutaModular.checklistConvalidacion}
          />
        )}

        {/* Tu primer paso esta semana */}
        <div className="rounded-2xl bg-[#EAF7F0] p-5">
          <h3 className="text-base font-extrabold text-[#0F5936]">
            Tu primer paso esta semana
          </h3>
          <p className="mt-1.5 text-base leading-relaxed text-[#14181F]">
            {cleanUiCopy(ruta.pasoWoop)}
          </p>
        </div>

        {/* Secciones colapsables limpias */}
        <Accordion
          type="multiple"
          value={openSections}
          onValueChange={setOpenSections}
          className="space-y-3"
        >
          <AccordionItem value="dia">
            <AccordionTrigger>Un martes típico y salidas laborales</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <p className="leading-relaxed text-[#14181F]">
                <strong>Cómo es el día a día:</strong> {ruta.diaReal}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#14181F]">En qué trabajarías:</strong>{" "}
                {c.salidas_laborales.join(" · ")}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#14181F]">Qué te piden al postular:</strong>{" "}
                {c.requisitos}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#14181F]">Para tener en cuenta:</strong>{" "}
                {cleanUiCopy(ruta.alertaRealidad)}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="profundo">
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#0F5936]" aria-hidden="true" />
                Sin filtro: primeros 2 ciclos, financiamiento y entrada laboral
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-2 rounded-xl bg-[#F6F3EC] p-4">
                <p className="text-sm font-extrabold text-[#0E1117]">
                  Primeros 2 ciclos (qué se lleva y qué frustra)
                </p>
                <ul className="list-disc space-y-1 pl-5 text-sm text-[#14181F]">
                  {deepDive.primerosDosCiclos.cursosBase.map((curso) => (
                    <li key={curso}>{curso}</li>
                  ))}
                </ul>
                <p className="text-xs text-[#4E5563]">
                  <strong>Base del colegio que ayuda:</strong>{" "}
                  {deepDive.primerosDosCiclos.cursosMineduRelacionados.join(", ")}.
                </p>
                <p className="text-sm leading-relaxed text-[#14181F]">
                  <strong>Choque típico al inicio:</strong>{" "}
                  {deepDive.primerosDosCiclos.queFrustraAlInicio}
                </p>
              </div>

              <div className="space-y-2 rounded-xl bg-[#EAF7F0] p-4">
                <p className="text-sm font-extrabold text-[#0F5936]">
                  Financiamiento real y puentes en Perú
                </p>
                <p className="text-sm leading-relaxed text-[#14181F]">
                  {deepDive.financiamientoPeru.rutaPublica}
                </p>
                <p className="text-xs leading-relaxed text-[#14181F]">
                  <strong>Beca 18:</strong> {deepDive.financiamientoPeru.beca18Tip}
                </p>
                <p className="text-xs leading-relaxed text-[#14181F]">
                  <strong>Puente modular:</strong> {deepDive.financiamientoPeru.puenteModular}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {deepDive.financiamientoPeru.enlacesOficiales.map((lnk) => (
                    <a
                      key={lnk.href}
                      href={lnk.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#157A4B]/30 bg-[#FDFBF7] px-2.5 py-1 text-xs font-bold text-[#0E1117] hover:border-[#0E1117]"
                    >
                      <span>{lnk.label}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl bg-[#EFEAE0] p-4 text-sm text-[#14181F]">
                <p className="font-extrabold text-[#0E1117]">Realidad laboral al egresar</p>
                <p>{deepDive.realidadLaboral.primerRolTipico}</p>
                <p className="text-xs text-[#14181F]">
                  <strong>Mientras estudias:</strong> {deepDive.realidadLaboral.mientrasEstudias}
                </p>
                <p className="text-xs text-[#14181F]">
                  {deepDive.realidadLaboral.independenciaYRemoto}
                </p>
                <p className="text-xs text-[#0E1117]">
                  <strong>IA vs. criterio humano:</strong> La IA apoya con{" "}
                  {deepDive.realidadLaboral.iaVsHumano.automatiza.toLowerCase()}; tu ventaja humana
                  está en {deepDive.realidadLaboral.iaVsHumano.ventajaHumana.toLowerCase()}.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="ia">
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <Cpu className="h-5 w-5 text-[#0E1117]" aria-hidden="true" />
                Cómo cambia con la IA y tarde simulada (3 min)
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div>
                <p className="font-bold text-[#14181F]">
                  Habilidades humanas que ganan valor:
                </p>
                <ul className="mt-2 space-y-2">
                  {ruta.radarIa.habilidadesHumanas.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-[#14181F]">
                      <CheckCircle2
                        className="mt-1 h-4 w-4 shrink-0 text-[#157A4B]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-bold text-[#14181F]">
                  Tareas que hoy apoya o automatiza la IA:
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {ruta.radarIa.automatiza.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div
                ref={challengeSectionRef}
                className={
                  initialFocus === "challenge"
                    ? "rounded-2xl ring-2 ring-[#D94B1E]/40 ring-offset-2"
                    : undefined
                }
              >
                <InteractiveMicroChallenge
                  carreraId={ruta.carreraId}
                  careerName={c.nombre}
                  area={c.area}
                  titulo={ruta.radarIa.microReto7Dias.titulo}
                  duracionHoras={ruta.radarIa.microReto7Dias.duracionHoras}
                  pasos={ruta.radarIa.microReto7Dias.pasos}
                  pruebaCriterioIa={ruta.radarIa.microReto7Dias.pruebaCriterioIa}
                  senalDeAjuste={ruta.radarIa.microReto7Dias.senalDeAjuste}
                  habilidadHumana={ruta.radarIa.habilidadesHumanas[0]}
                  automatizaEjemplo={ruta.radarIa.automatiza[0]}
                  onChallengeTried={onChallengeTried}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="porque">
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#157A4B]" aria-hidden="true" />
                Cómo verificamos esta información
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3">
              <ul className="space-y-1.5">
                {ruta.trazabilidad.map((t) => (
                  <li key={t}>• {cleanUiCopy(t)}</li>
                ))}
              </ul>
              {ruta.rutaModular.carreraRelacionadaNombre && (
                <p className="rounded-xl bg-[#EFEAE0] p-3.5 text-sm text-[#0E1117]">
                  <strong>Opción de convalidación relacionada:</strong>{" "}
                  {ruta.rutaModular.carreraRelacionadaNombre}.{" "}
                  {cleanUiCopy(ruta.rutaModular.notaHonesta)}
                </p>
              )}
              <p className="text-sm text-[#4E5563]">
                Antes de matricularte, verifica siempre el licenciamiento vigente de la universidad o instituto en SUNEDU o MINEDU. Los sueldos mostrados son una estimación referencial inicial (contrastar en Mi Carrera · MTPE).
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Puente práctico directo al Agente IA con esta carrera */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0E1117]/15 bg-[#EFEAE0]/70 p-4">
          <p className="text-sm font-bold text-[#0E1117]">
            ¿Tienes dudas específicas sobre {c.nombre}?
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              dispatchAskCareer({
                careerId: ruta.carreraId,
                careerName: c.nombre,
                careerArea: c.area,
                prompt: `Sobre ${c.nombre}, explícame en simple cómo saber si me gustaría de verdad, qué costos ocultos debo prever y cómo conversarlo con mi familia.`,
              });
            }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Preguntar a Rumbo</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
