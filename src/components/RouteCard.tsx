"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Play,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";

export function formatPension(min: number, max: number): string {
  return getCareerCostInfo(min, max).tableText;
}

interface RouteCardProps {
  ruta: RutaRecomendada;
  index?: number;
  featured?: boolean;
  whatIfBadge?: {
    label: string;
    tone?: "success" | "brand" | "warning";
  };
  isHighlighted?: boolean;
  challengeCompleted?: boolean;
  onViewRoute: (ruta: RutaRecomendada) => void;
  onTryChallenge?: (ruta: RutaRecomendada) => void;
}

export function RouteCard({
  ruta,
  index = 0,
  featured = false,
  whatIfBadge,
  isHighlighted = false,
  challengeCompleted = false,
  onViewRoute,
  onTryChallenge,
}: RouteCardProps) {
  const [showWhy, setShowWhy] = useState(false);
  const reduceMotion = useReducedMotion();
  const c = ruta.datosOficialesCsv;
  const theme = getPlanTheme(ruta.rol);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(ruta.carreraId);
  const isTech = c.tipo === "Programa técnico";
  const p = ruta.puntajeAuditable;
  const fitRatio = Math.max(0.28, Math.min(1, p.total / 100));
  const barColor =
    theme.key === "A"
      ? "bg-[#0E1117]"
      : theme.key === "B"
        ? "bg-[#157A4B]"
        : "bg-[#D94B1E]";

  const dataLedger = (
    <dl className="divide-y divide-[#E2DBD0] border-y border-[#E2DBD0] text-sm">
      <div className="flex items-center justify-between gap-2 py-2.5">
        <dt className="flex items-center gap-1.5 font-medium text-[#4E5563]">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Duración</span>
        </dt>
        <dd className="font-data font-bold text-[#0E1117]">
          {c.duracion_anios}a ({isTech ? "Técnica" : "Univ."})
        </dd>
      </div>

      <div className="flex items-center justify-between gap-2 py-2.5">
        <dt className="flex items-center gap-1.5 font-medium text-[#4E5563]">
          <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Costo ref.</span>
        </dt>
        <dd
          className={`font-data text-right font-bold ${
            cost.hasPublic ? "text-[#157A4B]" : "text-[#0E1117]"
          }`}
        >
          {cost.chipText}
        </dd>
      </div>

      <div className="flex items-center justify-between gap-2 py-2.5">
        <dt className="flex items-center gap-1.5 font-medium text-[#4E5563]">
          <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Sueldo inicial</span>
          <SalaryRefHint />
        </dt>
        <dd className="font-data font-bold text-[#0E1117]">{salary.label}</dd>
      </div>

      <div className="py-2.5">
        <dt className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4E5563]">
          <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#157A4B]" aria-hidden="true" />
          <span>Salidas laborales</span>
        </dt>
        <dd className="mt-1 text-sm leading-snug text-[#14181F]">
          {c.salidas_laborales.slice(0, 2).join(" · ")}
        </dd>
      </div>
    </dl>
  );

  const actionsBlock = (
    <div className="flex flex-col gap-2">
      <Button
        variant="primary"
        size="sm"
        className="w-full"
        onClick={() => onViewRoute(ruta)}
      >
        <span>Ver ruta completa</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Button>

      {onTryChallenge && (
        <button
          type="button"
          onClick={() => onTryChallenge(ruta)}
          className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors ${
            challengeCompleted
              ? "border-[#157A4B]/40 bg-[#EAF7F0] text-[#0F5936] hover:bg-[#D5EFE1]"
              : "border-[#CBC2B3] bg-[#F6F3EC] text-[#0E1117] hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          }`}
        >
          {challengeCompleted ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#157A4B]" aria-hidden="true" />
              <span>Tarde probada · Repetir</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#D94B1E]" aria-hidden="true" />
              <span>Probar una tarde (3 min)</span>
            </>
          )}
        </button>
      )}
    </div>
  );

  const narrativeBlock = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
        <span className="text-xs font-semibold text-[#4E5563]">{c.area}</span>
      </div>

      {whatIfBadge && (
        <motion.div
          key={whatIfBadge.label}
          initial={reduceMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
            whatIfBadge.tone === "success"
              ? "bg-[#EAF7F0] text-[#0F5936]"
              : whatIfBadge.tone === "warning"
                ? "bg-[#FFFBEB] text-[#92400E]"
                : "bg-[#EFEAE0] text-[#0E1117]"
          }`}
        >
          {whatIfBadge.label}
        </motion.div>
      )}

      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] text-[#0E1117]">
          <CareerAreaIcon area={c.area} className="h-5 w-5" />
        </span>
        <h3
          className={`min-w-0 break-words font-display font-extrabold leading-snug text-[#0E1117] ${
            featured ? "text-2xl sm:text-3xl" : "text-xl"
          }`}
        >
          {c.nombre}
        </h3>
      </div>

      <p className="text-sm leading-relaxed text-[#4E5563] sm:text-base">
        <strong className="text-[#0E1117]">Por qué encaja contigo: </strong>
        {cleanUiCopy(ruta.porQueEncaja)}
      </p>

      {/* Barra de ajuste editorial */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-[#4E5563]">
          <span>Ajuste con tus respuestas</span>
          <span className="font-data text-[#0E1117]">{p.total}/100 pts</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
          <motion.div
            initial={reduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: fitRatio }}
            transition={{
              duration: 0.45,
              delay: reduceMotion ? 0 : 0.1 + index * 0.08,
              ease: [0.23, 1, 0.32, 1],
            }}
            style={{ transformOrigin: "left center" }}
            className={`h-full w-full rounded-full ${barColor}`}
          />
        </div>
      </div>

      {/* Trazabilidad sin caja anidada */}
      <div className="border-t border-[#E2DBD0] pt-2">
        <button
          type="button"
          onClick={() => setShowWhy((v) => !v)}
          aria-expanded={showWhy}
          className="flex w-full cursor-pointer items-center justify-between gap-2 py-1.5 text-left text-xs font-bold text-[#0E1117] hover:text-[#B83B12]"
        >
          <span className="inline-flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-[#157A4B]" aria-hidden="true" />
            <span>Cómo llegué a esto</span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              showWhy ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {showWhy && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="space-y-2 pt-2 text-xs">
                <ul className="space-y-1 text-[#4E5563]">
                  {ruta.trazabilidad.slice(0, 3).map((reason) => (
                    <li key={reason} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#157A4B]"
                        aria-hidden="true"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
                <div className="font-data grid grid-cols-2 gap-1.5 border-t border-[#E2DBD0] pt-2 text-xs text-[#4E5563]">
                  <span>
                    Afinidad: <strong className="text-[#0E1117]">{p.riasec}/40</strong>
                  </span>
                  <span>
                    Cursos: <strong className="text-[#0E1117]">{p.notas}/25</strong>
                  </span>
                  <span>
                    Intereses: <strong className="text-[#0E1117]">{p.intereses}/20</strong>
                  </span>
                  <span>
                    Presup. S/: <strong className="text-[#0E1117]">{p.viabilidad}/15</strong>
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: reduceMotion ? 0 : index * 0.07 }}
      className={`w-full min-w-0 rounded-[22px] border bg-[#FDFBF7] p-6 transition-colors duration-150 ${
        isHighlighted
          ? "border-[#157A4B] ring-2 ring-[#157A4B]/20"
          : "border-[#E2DBD0] hover:border-[#0E1117]/40"
      }`}
    >
      {featured ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 lg:col-span-7">{narrativeBlock}</div>
          <div className="flex min-w-0 flex-col justify-between gap-5 lg:col-span-5 lg:border-l lg:border-[#E2DBD0] lg:pl-7">
            {dataLedger}
            {actionsBlock}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col justify-between gap-5">
          {narrativeBlock}
          {dataLedger}
          {actionsBlock}
        </div>
      )}
    </motion.article>
  );
}
