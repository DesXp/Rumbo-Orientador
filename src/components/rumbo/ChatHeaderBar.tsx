"use client";

import React from "react";
import { Maximize2, Trash2, X } from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface ChatHeaderBarProps {
  audience: AudienceMode;
  hasMessages: boolean;
  onAudienceChange?: (mode: AudienceMode) => void;
  onExpandToWorkspace?: () => void;
  onClearChat: () => void;
  onClose: () => void;
}

export function ChatHeaderBar({
  audience,
  hasMessages,
  onAudienceChange,
  onExpandToWorkspace,
  onClearChat,
  onClose,
}: ChatHeaderBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0E1117] px-3.5 py-2.5 text-[#FDFBF7] md:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <p className="flex items-center gap-1.5 font-display text-sm font-extrabold tracking-tight text-[#FDFBF7]">
          <span>Rumbo</span>
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#4ADE80]" aria-hidden="true" />
        </p>
        <div
          role="group"
          aria-label="Cambiar rol del chat"
          className="inline-flex rounded-full border border-white/20 bg-white/8 p-0.5"
        >
          <button
            type="button"
            onClick={() => onAudienceChange?.("estudiante")}
            aria-pressed={audience === "estudiante"}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
              audience === "estudiante"
                ? "bg-[#FDFBF7] text-[#0E1117]"
                : "text-[#D6D0C4] hover:bg-white/12"
            }`}
          >
            Estudiante
          </button>
          <button
            type="button"
            onClick={() => onAudienceChange?.("familia")}
            aria-pressed={audience === "familia"}
            className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
              audience === "familia"
                ? "bg-[#FDFBF7] text-[#0E1117]"
                : "text-[#D6D0C4] hover:bg-white/12"
            }`}
          >
            Familia
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {onExpandToWorkspace && (
          <button
            type="button"
            aria-label="Abrir vista completa con pizarra interactiva"
            title="Expandir con pizarra interactiva"
            onClick={onExpandToWorkspace}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-[#FDFBF7] transition-colors hover:bg-white/18"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {hasMessages && (
          <button
            type="button"
            aria-label="Borrar historial del chat"
            title="Borrar historial"
            onClick={onClearChat}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-[#FDFBF7] transition-colors hover:bg-white/18"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          aria-label="Cerrar asistente Rumbo"
          title="Cerrar"
          onClick={onClose}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/8 text-[#FDFBF7] transition-colors hover:bg-white/18"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
