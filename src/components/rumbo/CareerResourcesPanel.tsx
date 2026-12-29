"use client";

import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { getCareerResources } from "@/lib/career-resources";

interface CareerResourcesPanelProps {
  area: string;
  tipo: string;
  microRetoTitulo?: string;
  microRetoDuracion?: string;
}

type ResourceTab = "plataformas" | "instituciones" | "becas" | "eventos";

const TABS: ReadonlyArray<{
  id: ResourceTab;
  label: string;
  Icon: typeof BookOpen;
}> = [
  { id: "plataformas", label: "Plataformas gratis", Icon: BookOpen },
  { id: "instituciones", label: "Instituciones", Icon: Building2 },
  { id: "becas", label: "Becas", Icon: Award },
  { id: "eventos", label: "Eventos", Icon: Calendar },
];

export function CareerResourcesPanel({
  area,
  tipo,
  microRetoTitulo,
  microRetoDuracion,
}: CareerResourcesPanelProps) {
  const [tab, setTab] = useState<ResourceTab>("plataformas");
  const bundle = getCareerResources(area, tipo);
  const links = bundle[tab];

  return (
    <section
      aria-label="Recursos, instituciones, becas y eventos"
      className="rounded-2xl border border-[#E2DBD0] bg-[#FDFBF7] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#0E1117]">
            Recursos para explorar hoy
          </h3>
          <p className="mt-0.5 text-xs text-[#4E5563]">
            Enlaces verificados para probar el área, revisar licenciamiento y ver becas.
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Categorías de recursos"
        className="mt-3 flex flex-wrap gap-1.5"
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
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? "border-[#0E1117] bg-[#0E1117] text-white"
                  : "border-[#E2DBD0] bg-[#F6F3EC] text-[#4E5563] hover:border-[#0E1117] hover:text-[#0E1117]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {links.map((item) => (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5 transition-colors hover:border-[#0E1117] hover:bg-[#FDFBF7]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-extrabold text-[#0E1117] group-hover:text-[#D94B1E]">
                  {item.title}
                </span>
                <ExternalLink
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E5563] group-hover:text-[#D94B1E]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
                {item.description}
              </p>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#4E5563]">{item.provider}</span>
              <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 font-bold text-[#0E1117]">
                {item.tag}
              </span>
            </div>
          </a>
        ))}
      </div>

      {tab === "plataformas" && microRetoTitulo && (
        <div className="mt-3.5 rounded-xl border border-[#157A4B]/25 bg-[#EAF7F0] p-3.5 text-xs text-[#0F5936]">
          <p className="font-extrabold">
            Actividad práctica sugerida ({microRetoDuracion || "7 días"}):
          </p>
          <p className="mt-1 leading-relaxed">{microRetoTitulo}</p>
        </div>
      )}
    </section>
  );
}
