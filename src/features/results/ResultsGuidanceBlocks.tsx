"use client";

import React from "react";
import {
  BookOpenCheck,
  Compass,
  Download,
  ExternalLink,
  HeartHandshake,
  Printer,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { ExplorationPassport } from "@/lib/exploration-passport";
import type {
  AlivioPreocupacion,
  OrientarResponse,
  RiasecKey,
} from "@/lib/schemas";
import { cleanUiCopy } from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const RIASEC_HUMAN_LABELS: Record<RiasecKey, string> = {
  R: "Práctico y técnico",
  I: "Analítico e investigación",
  A: "Creativo y diseño",
  S: "Social y acompañamiento",
  E: "Gestión e iniciativa",
  C: "Orden y precisión",
};

export function AlivioPreocupacionCard({
  alivio,
}: {
  alivio: AlivioPreocupacion;
}) {
  return (
    <Card className="border-[#E2DBD0] bg-[#FDFBF7]">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
              Para tu preocupación principal
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-[#14181F] sm:text-xl">
              {cleanUiCopy(alivio.titulo)}
            </h2>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#4E5563] sm:text-base">
          {cleanUiCopy(alivio.validacion)}
        </p>

        <div className="rounded-2xl bg-[#EFEAE0] p-4 sm:p-5">
          <p className="text-sm font-extrabold text-[#0E1117]">
            Lo que muestran los datos reales en Perú
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#14181F]">
            {cleanUiCopy(alivio.datosVerificados)}
          </p>
          <p className="mt-2 text-xs text-[#4E5563]">
            Fuentes: {alivio.fuente}
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF7F0] p-4 sm:p-5">
          <p className="text-sm font-extrabold text-[#0F5936]">
            Algo concreto que puedes hacer esta semana sin gastar un sol
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#14181F]">
            {cleanUiCopy(alivio.accionConcreta)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ScctSelfEfficacyNotice({ axes }: { axes: RiasecKey[] }) {
  if (!axes || axes.length === 0) return null;

  const labels = axes.map((key) => RIASEC_HUMAN_LABELS[key] ?? key);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-4 sm:p-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDFBF7] text-[#0F5936] ring-1 ring-[#157A4B]/25">
        <Compass className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-extrabold text-[#0F5936]">
          No descartamos lo que te interesa aunque hoy te genere dudas
        </p>
        <p className="text-sm leading-relaxed text-[#14181F]">
          Marcaste interés en <strong>{labels.join(" y ")}</strong> con menor
          seguridad por ahora. Esas habilidades son entrenables: por eso
          mantenemos rutas afines y te sugerimos empezar con un micro-reto corto
          de 7 días antes de descartarlas.
        </p>
      </div>
    </div>
  );
}

export function PuenteHumanoCard({
  puente,
  onPrintForTutor,
  onDownloadSummaryHtml,
}: {
  puente: OrientarResponse["puenteHumano"];
  onPrintForTutor?: () => void;
  onDownloadSummaryHtml?: () => void;
}) {
  return (
    <Card className="border-[#E2DBD0] bg-[#FDFBF7]">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
              Apoyo humano gratuito en Perú
            </p>
            <h3 className="mt-0.5 text-lg font-extrabold text-[#0E1117]">
              {cleanUiCopy(puente.titulo)}
            </h3>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#14181F]">
          Esta plataforma orienta tu exploración inicial, pero conversar con un especialista o docente de confianza te ayuda a aterrizar tus opciones en tu contexto real.
        </p>

        <ul className="space-y-2">
          {puente.recursos.map((recurso) => (
            <li
              key={recurso}
              className="flex items-start gap-2 rounded-xl bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#14181F]"
            >
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0F5936]"
                aria-hidden="true"
              />
              <span>{cleanUiCopy(recurso)}</span>
            </li>
          ))}
        </ul>

        {(onPrintForTutor || onDownloadSummaryHtml) && (
          <div className="space-y-2 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-4">
            <p className="text-sm font-extrabold text-[#0F5936]">
              Lleva tu hoja de 1 página a tutoría o SOVIO (gratis)
            </p>
            <p className="text-xs leading-relaxed text-[#14181F]">
              Incluye tus 3 rutas, costos referenciales, preguntas de entrevista y avances de tu pasaporte sin datos personales.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {onDownloadSummaryHtml && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={onDownloadSummaryHtml}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Descargar hoja lista</span>
                </Button>
              )}
              {onPrintForTutor && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onPrintForTutor}
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Imprimir / Guardar PDF</span>
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5 pt-1">
          <a
            href="https://micarrera.trabajo.gob.pe/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-4 py-2 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          >
            <span>Mi Carrera / SOVIO (MTPE)</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="https://www.tuni.pe/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-4 py-2 text-sm font-bold text-[#0E1117] transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]"
          >
            <span>Verificar en TUNI.PE</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <p className="border-t border-[#E2DBD0] pt-3 text-xs leading-relaxed text-[#4E5563]">
          Recursos públicos y de acceso libre. No necesitas registrarte en Rumbo para consultarlos ni compartir tus datos personales.
        </p>
      </CardContent>
    </Card>
  );
}

export function CalmModeResultsView({
  result,
  routesGrid,
  onShowAllTools,
  onOpenMethodology,
}: {
  result: OrientarResponse;
  routesGrid: React.ReactNode;
  onShowAllTools: () => void;
  onOpenMethodology: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-5">
        <div className="max-w-2xl space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
            Modo calma activo
          </p>
          <p className="text-sm font-bold text-[#14181F] sm:text-base">
            Sin apuros ni decisiones definitivas: revisa tus 3 opciones y elige solo 1 paso pequeño esta semana.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onShowAllTools}>
          Ver todas las herramientas
        </Button>
      </div>

      {routesGrid}

      <ScctSelfEfficacyNotice
        axes={result.resumenPerfil.autoeficaciaBajaConInteres ?? []}
      />

      {result.alivioPreocupacion && (
        <AlivioPreocupacionCard alivio={result.alivioPreocupacion} />
      )}

      <PuenteHumanoCard puente={result.puenteHumano} />

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DBD0] pt-6">
        <p className="max-w-2xl text-xs leading-relaxed text-[#4E5563] sm:text-sm">
          {result.avisoEtico}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenMethodology}
          className="shrink-0"
        >
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          <span>Metodología y fuentes</span>
        </Button>
      </div>
    </div>
  );
}

const MOOD_PRINT_LABELS = {
  subio: "Subió mi interés",
  igual: "Se mantuvo igual",
  bajo: "Bajó (me sirvió descartar)",
} as const;

export function ResultsPrintSummary({
  result,
  activeSection,
  passport,
}: {
  result: OrientarResponse;
  activeSection: string;
  passport?: ExplorationPassport | null;
}) {
  const passportRows = passport
    ? result.rutas
        .map((r) => {
          const entry = passport.routes[r.carreraId];
          if (!entry) return null;
          const done = Object.values(entry.milestones).filter(Boolean).length;
          const notes = entry.interviewNotes.filter((n) => n.trim().length > 0);
          if (done === 0 && !entry.interestShift && !entry.reflection && notes.length === 0) {
            return null;
          }
          return {
            carreraId: r.carreraId,
            nombre: r.datosOficialesCsv.nombre,
            done,
            mood: entry.interestShift ? MOOD_PRINT_LABELS[entry.interestShift] : "Sin marcar",
            reflection: entry.reflection,
            notes,
          };
        })
        .filter((row): row is NonNullable<typeof row> => Boolean(row))
    : [];

  return (
    <div className="mt-6 hidden space-y-4 print:block">
      {activeSection !== "caminos" && (
        <div className="space-y-2 border-t border-[#CBC2B3] pt-4">
          <h2 className="text-base font-extrabold text-[#14181F]">
            Resumen de tus 3 rutas para explorar
          </h2>
          <ul className="space-y-2 text-sm text-[#14181F]">
            {result.rutas.map((r) => (
              <li key={r.carreraId} className="rounded-lg border border-[#CBC2B3] p-2.5">
                <strong>{r.rol}: {r.datosOficialesCsv.nombre}</strong> ({r.datosOficialesCsv.tipo}, {r.datosOficialesCsv.duracion_anios} años) — {cleanUiCopy(r.porQueEncaja)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {passportRows.length > 0 && (
        <div className="space-y-2 border-t border-[#CBC2B3] pt-4 text-sm text-[#14181F]">
          <h2 className="text-base font-extrabold text-[#14181F]">
            Pasaporte de exploración (para tutoría escolar o SOVIO)
          </h2>
          <ul className="space-y-2">
            {passportRows.map((row) => (
              <li key={row.carreraId} className="rounded-lg border border-[#CBC2B3] p-2.5">
                <p>
                  <strong>{row.nombre}</strong> · {row.done}/4 hitos · Termómetro: {row.mood}
                </p>
                {row.reflection && <p className="mt-1 text-xs">Reflexión: {row.reflection}</p>}
                {row.notes.length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                    {row.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeSection !== "familia" && result.modoFamilia && (
        <div className="space-y-2 border-t border-[#CBC2B3] pt-4 text-sm text-[#14181F]">
          <h2 className="text-base font-extrabold text-[#14181F]">
            Guía rápida para conversar en familia
          </h2>
          <p>{result.modoFamilia.resumenPadres}</p>
          <p><strong>Gastos reales a considerar:</strong> {result.modoFamilia.alertaCostosOcultos}</p>
          <p><strong>Acuerdo de revisión temprana:</strong> {result.modoFamilia.clausulaRevision}</p>
          <ol className="list-decimal space-y-1 pl-5">
            {result.modoFamilia.preguntasEntrevista.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
