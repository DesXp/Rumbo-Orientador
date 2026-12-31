"use client";

import React from "react";
import { ExternalLink, ShieldCheck, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ChatPrivacyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasMessages: boolean;
  onClearHistory: () => void;
}

const OFFICIAL_LINKS = [
  {
    label: "TUNI.PE (SUNEDU)",
    detail: "Universidades licenciadas y programas oficiales",
    href: "https://www.tuni.pe/",
  },
  {
    label: "Mi Carrera (MTPE)",
    detail: "Demanda laboral y remuneraciones referenciales en Perú",
    href: "https://micarrera.trabajo.gob.pe/",
  },
  {
    label: "PRONABEC (Beca 18)",
    detail: "Becas y créditos educativos del Estado peruano",
    href: "https://www.pronabec.gob.pe/",
  },
] as const;

export function ChatPrivacyDialog({
  open,
  onOpenChange,
  hasMessages,
  onClearHistory,
}: ChatPrivacyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="text-lg font-extrabold text-[#0E1117]">
              Privacidad y uso del chat
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-[#4E5563]">
              Rumbo es orientativo, gratuito y no requiere cuenta ni registro.
            </DialogDescription>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#14181F]">
          <div className="rounded-xl border border-[#E2DBD0] bg-[#F6F3EC] p-3.5">
            <p className="font-bold text-[#0E1117]">Tus datos y el historial</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4E5563]">
              No escribas tu nombre, DNI, colegio ni datos de otras personas. Si
              hay un proveedor de IA habilitado, tu pregunta puede enviarse para
              generar la respuesta; antes intentamos quitar datos personales
              evidentes. El historial se guarda solo en este dispositivo durante
              24 horas (si usas una PC compartida, pulsa «Salir y borrar de esta
              PC» al terminar). El código temporal solo recupera tus rutas, no
              la conversación.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2DBD0] bg-[#FDFBF7] p-3.5">
            <p className="font-bold text-[#0E1117]">
              Fuentes oficiales para contrastar en Perú
            </p>
            <ul className="mt-2 space-y-2">
              {OFFICIAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-[#F6F3EC]"
                  >
                    <span>
                      <strong className="text-[#0E1117] group-hover:text-[#1D4ED8]">
                        {item.label}
                      </strong>
                      <span className="block text-[#4E5563]">{item.detail}</span>
                    </span>
                    <ExternalLink
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4E5563] group-hover:text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {hasMessages ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClearHistory();
                onOpenChange(false);
              }}
              className="text-[#8F2A09] hover:border-[#8F2A09] hover:bg-[#FFF1EB]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Borrar historial del chat</span>
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Entendido
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
