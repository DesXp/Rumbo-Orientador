"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  ExternalLink,
  Gift,
} from "lucide-react";
import { getCareerResources } from "@/lib/career-resources";

export type ResourceTab =
  | "plataformas"
  | "beneficios"
  | "becas"
  | "instituciones"
  | "eventos";

interface CareerResourcesPanelProps {
  area: string;
  tipo: string;
  microRetoTitulo?: string;
  microRetoDuracion?: string;
  initialTab?: ResourceTab;
}

const TABS: ReadonlyArray<{
  id: ResourceTab;
  label: string;
  Icon: typeof BookOpen;
}> = [
  { id: "plataformas", label: "Plataformas gratis", Icon: BookOpen },
  { id: "beneficios", label: "Beneficios estudiante", Icon: Gift },
  { id: "becas", label: "Becas y posgrado", Icon: Award },
  { id: "instituciones", label: "Instituciones", Icon: Building2 },
  { id: "eventos", label: "Eventos", Icon: Calendar },
];

export function CareerResourcesPanel({
  area,
  tipo,
  microRetoTitulo,
  microRetoDuracion,
  initialTab = "plataformas",
}: CareerResourcesPanelProps) {
  const [tab, setTab] = useState<ResourceTab>(initialTab);
  const bundle = getCareerResources(area, tipo);
  const links = bundle[tab];

  return (
    <section
      aria-label="Recursos, instituciones, becas y eventos"
      className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight text-[#0E1117]">
            Recursos para explorar hoy
          </h3>
          <p className="mt-1 text-sm text-[#4E5563]">
            Enlaces verificados para probar el área, aprovechar beneficios de estudiante, revisar licenciamiento y consultar becas.
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Categorías de recursos"
        className="mt-4 flex flex-wrap gap-2"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-bold transition-[background-color,color,border-color] duration-150 ${
                active
                  ? "border-[#0E1117] bg-[#0E1117] text-white"
                  : "border-[#D4D4D8] bg-white text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {links.map((item) => (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/45 p-4 transition-[border-color,background-color] duration-150 hover:border-[#0E1117] hover:bg-white"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-[15px] font-extrabold text-[#0E1117] transition-colors group-hover:text-[#D94B1E]">
                  {item.title}
                </span>
                <ExternalLink
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-hover:text-[#D94B1E]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5563]">
                {item.description}
              </p>
            </div>
            <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#4E5563]">{item.provider}</span>
              <span className="rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 font-bold text-[#0E1117]">
                {item.tag}
              </span>
            </div>
          </a>
        ))}
      </div>

      {tab === "plataformas" && microRetoTitulo && (
        <div className="mt-5 rounded-2xl border border-[#157A4B]/25 bg-[#EAF7F0] p-4 text-sm text-[#0F5936]">
          <p className="font-extrabold">
            Actividad práctica sugerida ({microRetoDuracion || "7 días"}):
          </p>
          <p className="mt-1 leading-relaxed">{microRetoTitulo}</p>
        </div>
      )}

      {tab === "beneficios" && (
        <div className="mt-5 rounded-2xl border border-[#1B4B9B]/20 bg-[#EFF6FF] p-4 text-sm leading-relaxed text-[#1E3A8A]">
          <p className="font-bold">
            También aplica en institutos públicos y privados licenciados
          </p>
          <p className="mt-1 text-[#1E40AF]">
            Con presupuesto ajustado puedes estudiar en un instituto público licenciado por MINEDU (sin pensión mensual) y acceder igualmente al medio pasaje con carné vigente. Los beneficios y licencias de software específicos por cada carrera se agregarán de forma curada carrera por carrera.
          </p>
        </div>
      )}

      {tab === "becas" && (
        <div className="mt-5 rounded-2xl border border-[#D97706]/25 bg-[#FFFBEB] p-4 text-sm leading-relaxed text-[#78350F]">
          <p className="font-bold">
            Revisa también las becas internas de cada institución
          </p>
          <p className="mt-1">
            Además de PRONABEC, muchas universidades e institutos licenciados ofrecen descuentos por tercio/quinto superior, situación socioeconómica, deporte o talento. Todas las becas dependen de convocatoria, vacantes y requisitos vigentes.
          </p>
        </div>
      )}
    </section>
  );
}
