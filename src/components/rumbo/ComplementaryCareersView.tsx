"use client";

import React, { useState } from "react";
import {
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GraduationCap,
  Layers,
} from "lucide-react";
import type { ComplementaryCareer } from "@/lib/complementary-careers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface ComplementaryCareersViewProps {
  items?: ComplementaryCareer[];
}

export function ComplementaryCareersView({
  items = [],
}: ComplementaryCareersViewProps) {
  const [expanded, setExpanded] = useState(false);

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0E1117] text-[#8FE0B7]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xl font-extrabold text-[#14181F]">
              Alternativas complementarias fuera del catálogo base
            </h3>
            <p className="text-xs text-[#4E5563]">
              Recomendaciones adicionales oficiales (IESP, formación dual y certificaciones modulares) que enriquecen tu perspectiva sin alterar tus 3 rutas base.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3.5 py-1.5 text-xs font-bold text-[#0E1117] transition-colors hover:bg-[#EFEAE0]"
        >
          <span>{expanded ? "Ocultar complementarias" : "Ver 2 complementarias"}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card
              key={item.id}
              className="border border-[#CBC2B3] bg-gradient-to-br from-white to-[#F6F3EC] shadow-sm transition-all hover:shadow-md"
            >
              <CardContent className="space-y-3.5 p-5">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="brand">
                    {item.tipo}
                  </Badge>
                  <span className="text-xs font-extrabold text-[#0F5936]">
                    {item.costoReferencial}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-[#0E1117]">
                    {item.nombre}
                  </h4>
                  <p className="text-xs font-semibold text-[#4E5563]">
                    Duración: {item.duracion} · Área: {item.area}
                  </p>
                </div>

                <div className="rounded-xl bg-[#EFEAE0]/70 p-3 text-xs leading-relaxed text-[#14181F]">
                  <p className="font-bold text-[#0E1117]">Por qué complementa tu perfil:</p>
                  <p className="mt-1 text-[#14181F]">{item.porQueComplementa}</p>
                </div>

                <div className="rounded-xl bg-[#EAF7F0]/70 p-3 text-xs leading-relaxed text-[#0F5936]">
                  <p className="font-bold text-[#0F5936]">Articulación con tus rutas:</p>
                  <p className="mt-1 text-[#0F5936]">{item.articulacionRecomendada}</p>
                </div>

                <div className="flex items-center gap-1.5 border-t border-[#E2DBD0] pt-2.5 text-xs text-[#4E5563]">
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0 text-[#0E1117]" />
                  <span>Fuente: {item.fuenteOficial}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
