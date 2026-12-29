"use client";

import React from "react";
import { BookOpenCheck, CheckCircle2, ExternalLink } from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import { Card, CardContent } from "@/components/ui/card";
import { LottieVisual } from "@/components/rumbo/LottieVisual";

interface CareerActionResourcesProps {
  rutas: RutaRecomendada[];
  ciudad: string;
}

const OFFICIAL_PERU_LINKS = [
  {
    name: "TUNI.PE (SUNEDU)",
    desc: "Verifica universidades licenciadas y carreras en tu región.",
    href: "https://www.tuni.pe/",
  },
  {
    name: "Institutos licenciados (MINEDU)",
    desc: "Consulta IEST/EEST licenciados y convalidación (Ley 30512).",
    href: "https://www.gob.pe/7775-licenciamiento-para-instituto-y-escuela-de-educacion-superior-del-minedu",
  },
  {
    name: "Mi Carrera (MTPE)",
    desc: "Consulta ingresos y demanda laboral formal en Perú.",
    href: "https://micarrera.trabajo.gob.pe/",
  },
  {
    name: "Beca 18 (PRONABEC)",
    desc: "Requisitos y cronograma para beca integral + manutención.",
    href: "https://www.pronabec.gob.pe/beca-18/",
  },
];

export function CareerActionResources({
  rutas,
  ciudad,
}: CareerActionResourcesProps) {
  if (rutas.length === 0) return null;

  return (
    <Card className="border-[#E2DBD0] bg-[#FDFBF7]">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F5936]">
              Guía práctica para decidir con hechos
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0E1117] sm:text-xl">
              Qué implica cada opción y tus recursos gratuitos en {ciudad}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4E5563] sm:text-sm">
              Antes de matricularte, prueba 1 micro-reto gratuito de 7 días y verifica el licenciamiento oficial.
            </p>
          </div>
          <LottieVisual
            src="/lottie/books.lottie"
            className="hidden h-20 w-20 shrink-0 sm:block"
          />
        </div>

        {/* Qué implica cada una de tus 3 rutas */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {rutas.map((r) => {
            const c = r.datosOficialesCsv;
            return (
              <div
                key={r.carreraId}
                className="flex flex-col justify-between rounded-2xl border border-[#E2DBD0] bg-[#F6F3EC] p-4"
              >
                <div className="space-y-2">
                  <p className="text-sm font-extrabold text-[#0E1117]">
                    {c.nombre}
                  </p>
                  <p className="text-xs leading-relaxed text-[#4E5563]">
                    <strong>Qué implica:</strong> {r.alertaRealidad}
                  </p>
                  <div className="rounded-xl bg-[#FDFBF7] p-2.5 text-xs text-[#14181F] ring-1 ring-[#E2DBD0]">
                    <p className="flex items-center gap-1 font-extrabold text-[#0F5936]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Micro-reto 7 días (gratis):</span>
                    </p>
                    <p className="mt-1 leading-snug text-[#4E5563]">
                      {r.pasoWoop}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Portales oficiales verificados en Perú */}
        <div className="border-t border-[#E2DBD0] pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0E1117]">
            <BookOpenCheck className="h-4 w-4 text-[#0E1117]" aria-hidden="true" />
            <span>Portales oficiales para validar hoy</span>
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICIAL_PERU_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3 transition-colors hover:border-[#0E1117] hover:bg-[#EFEAE0]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0E1117]">
                    {link.name}
                  </span>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[#4E5563] group-hover:text-[#D94B1E]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-snug text-[#4E5563]">
                  {link.desc}
                </p>
              </a>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
