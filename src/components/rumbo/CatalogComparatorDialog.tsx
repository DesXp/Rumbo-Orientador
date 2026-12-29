"use client";

import React from "react";
import { Scale, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { SalaryRefHint } from "@/components/rumbo/SalaryRefHint";

interface CatalogComparatorDialogProps {
  items: CatalogExplorerItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
}

const AI_LABELS: Record<CatalogExplorerItem["nivelTransformacion"], string> = {
  alta: "Alta transformación IA",
  "media-alta": "Transformación media-alta",
  media: "Transformación moderada",
  "baja-media": "Alta ventaja presencial",
};

export function CatalogComparatorDialog({
  items,
  open,
  onOpenChange,
  onRemove,
}: CatalogComparatorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto p-6 sm:max-w-5xl sm:p-8">
        <div className="pr-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E1117] text-[#D94B1E]">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <DialogTitle className="text-2xl font-extrabold text-[#0E1117]">
                Comparador de Carreras ({items.length})
              </DialogTitle>
              <DialogDescription className="text-sm text-[#4E5563]">
                Compara lado a lado duración, costos en soles, sueldos referenciales e impacto de la IA en Perú.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E2DBD0]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2DBD0] bg-[#F6F3EC]">
                <th className="w-40 px-4 py-4 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
                  Criterio
                </th>
                {items.map((item) => (
                  <th key={item.career.id} className="px-4 py-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CareerAreaIcon
                          area={item.career.area}
                          className="h-9 w-9 shrink-0"
                        />
                        <div>
                          <p className="text-base font-extrabold text-[#0E1117]">
                            {item.career.nombre}
                          </p>
                          <p className="text-xs font-semibold text-[#4E5563]">
                            {item.career.area}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Quitar ${item.career.nombre} del comparador`}
                        onClick={() => onRemove(item.career.id)}
                        className="cursor-pointer rounded-lg p-1 text-[#4E5563] hover:bg-[#E2DBD0] hover:text-[#14181F]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2DBD0] bg-[#FDFBF7]">
              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  Modalidad y duración
                </td>
                {items.map((item) => {
                  const isTech = item.career.tipo === "Programa técnico";
                  return (
                    <td key={item.career.id} className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          isTech
                            ? "bg-[#EAF7F0] text-[#0F5936]"
                            : "bg-[#EFEAE0] text-[#0E1117]"
                        }`}
                      >
                        {item.career.duracion_anios} años · {item.career.tipo}
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  Costo mensual (S/)
                </td>
                {items.map((item) => {
                  const cost = getCareerCostInfo(
                    item.career.pension_mensual_min_soles_ref,
                    item.career.pension_mensual_max_soles_ref
                  );
                  return (
                    <td key={item.career.id} className="px-4 py-3.5">
                      <p
                        className={`font-extrabold ${
                          cost.hasPublic ? "text-[#0F5936]" : "text-[#14181F]"
                        }`}
                      >
                        {cost.publicBadge}
                      </p>
                      <p className="text-xs tabular-nums text-[#4E5563]">
                        {cost.privateDetail}
                      </p>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  <span className="inline-flex items-center gap-1">
                    <span>Sueldo inicial ref.</span>
                    <SalaryRefHint />
                  </span>
                </td>
                {items.map((item) => {
                  const salary = getCareerSalaryRange(item.career.id);
                  return (
                    <td
                      key={item.career.id}
                      className="px-4 py-3.5 font-extrabold tabular-nums text-[#0E1117]"
                    >
                      {salary.label}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  Impacto IA (2026–2030)
                </td>
                {items.map((item) => (
                  <td key={item.career.id} className="px-4 py-3.5">
                    <p className="font-bold text-[#14181F]">
                      {AI_LABELS[item.nivelTransformacion]}
                    </p>
                    {item.habilidadesHumanas[0] && (
                      <p className="mt-1 text-xs text-[#4E5563]">
                        Clave humana: {item.habilidadesHumanas[0]}
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  Salidas laborales
                </td>
                {items.map((item) => (
                  <td
                    key={item.career.id}
                    className="px-4 py-3.5 text-xs leading-relaxed text-[#4E5563]"
                  >
                    {item.career.salidas_laborales.join(" · ")}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#4E5563]">
                  Cursos clave
                </td>
                {items.map((item) => (
                  <td
                    key={item.career.id}
                    className="px-4 py-3.5 text-xs leading-relaxed text-[#4E5563]"
                  >
                    {item.career.cursos_relacionados.join(", ")}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-xs text-[#4E5563]">
          *Sueldos iniciales: estimación referencial (validar en Mi Carrera · MTPE). Pensiones y duración son referenciales del catálogo de 40 carreras (verificar licenciamiento en SUNEDU/MINEDU).
        </p>
      </DialogContent>
    </Dialog>
  );
}
