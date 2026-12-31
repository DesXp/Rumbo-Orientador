"use client";

import React from "react";
import {
  BookOpenCheck,
  Calculator,
  Database,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface MethodologyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const OFFICIAL_SOURCE_LINKS = [
  {
    name: "TUNI.PE · SUNEDU",
    detail: "Universidades licenciadas y oferta académica oficial.",
    href: "https://www.tuni.pe/",
  },
  {
    name: "Mi Carrera · MTPE",
    detail: "Demanda laboral formal e ingresos referenciales en Perú.",
    href: "https://micarrera.trabajo.gob.pe/",
  },
  {
    name: "Beca 18 · PRONABEC",
    detail: "Requisitos, cronogramas y becas integrales vigentes.",
    href: "https://www.pronabec.gob.pe/beca-18/",
  },
  {
    name: "MINEDU · Superior Tecnológica",
    detail: "Institutos y escuelas técnicas públicas licenciadas.",
    href: "https://www.minedu.gob.pe/superior-tecnologica/",
  },
  {
    name: "INEI · Empleo y Demografía",
    detail: "Indicadores nacionales de empleo juvenil y proyecciones.",
    href: "https://www.inei.gob.pe/",
  },
  {
    name: "WEF · Future of Jobs 2025",
    detail: "Referencia global sobre cambio de habilidades hacia 2030.",
    href: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/",
  },
] as const;

export function MethodologyDialog({
  open,
  onOpenChange,
}: MethodologyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-[#E4E4E7] bg-white text-[#14181F]">
        <DialogTitle className="text-xl font-extrabold text-[#0E1117]">
          Fuentes públicas y metodología
        </DialogTitle>
        <DialogDescription className="text-sm text-[#4E5563]">
          Respaldo transparente, enlaces directos para verificar cada dato y alcance del orientador.
        </DialogDescription>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#14181F]">
          <section className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5]/75 p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0E1117]">
              <Database className="h-4 w-4 shrink-0 text-[#D94B1E]" aria-hidden="true" />
              <h3>1. Enlaces a fuentes verificables</h3>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {OFFICIAL_SOURCE_LINKS.map((src) => (
                <a
                  key={src.name}
                  href={src.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-3 transition-colors hover:border-[#0E1117]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0E1117] group-hover:text-[#D94B1E]">
                      {src.name}
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 text-[#71717A] group-hover:text-[#D94B1E]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-snug text-[#4E5563]">
                    {src.detail}
                  </p>
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0E1117]">
              <Calculator className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
              <h3>2. Cómo se calculan las opciones</h3>
            </div>
            <p className="mt-1.5 text-sm text-[#4E5563]">
              El asistente <strong className="text-[#0E1117]">nunca</strong> inventa carreras ni puntajes: evalúa las 40 opciones del catálogo combinando afinidad por intereses (40 pts), cursos escolares relacionados (25 pts), fortalezas y horizonte cercano (20 pts) y viabilidad económica (15 pts), asegurando paridad entre rutas técnicas de 3 años y universitarias.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E4E4E7] bg-white p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0E1117]">
              <BookOpenCheck className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
              <h3>3. Base vocacional y separación de datos</h3>
            </div>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#4E5563]">
              <li>
                <strong className="text-[#0E1117]">Dimensiones y escenarios:</strong> combina intereses <strong>SETPOINT</strong>, perfil <strong>RIASEC</strong>, habilidades transferibles <strong>SCCT / O*NET</strong> y valores ocupacionales.
              </li>
              <li>
                <strong className="text-[#0E1117]">Capa referencial separada:</strong> los rangos de ingreso inicial, la manutención referencial fuera de ciudad (~S/ 1,260/mes) y pensiones de referencia se muestran para orientar y deben contrastarse en cada institución.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#D97706]/30 bg-[#FFFBEB] p-4 text-[#78350F]">
            <div className="flex items-center gap-2 font-extrabold text-[#92400E]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3>4. Alcance orientador</h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed">
              Rumbo es una herramienta exploratoria inicial y no reemplaza una evaluación psicológica integral. Si deseas orientación presencial gratuita en Perú, puedes acudir al servicio{" "}
              <a
                href="https://www.gob.pe/mtpe"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline underline-offset-2 hover:text-[#0E1117]"
              >
                SOVIO del MTPE
              </a>{" "}
              o al departamento psicopedagógico de tu institución.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
