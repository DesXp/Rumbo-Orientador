"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  KeyRound,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";

interface SessionManagementPanelProps {
  hasResult: boolean;
  tone?: "light" | "dark";
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

export function SessionManagementPanel({
  hasResult,
  tone = "light",
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SessionManagementPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(ev: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(ev.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(ev: KeyboardEvent) {
      if (ev.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <div ref={menuRef} className="relative flex items-center">
      <button
        type="button"
        aria-label="Sesión y privacidad"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94B1E] ${
          tone === "dark"
            ? menuOpen
              ? "border-white/30 bg-white/15 text-white"
              : "border-white/15 bg-white/8 text-[#E4E4E7] hover:border-white/30 hover:bg-white/14 hover:text-white"
            : menuOpen
              ? "border-[#0E1117] bg-[#F4F4F5] text-[#0E1117]"
              : "border-[#D4D4D8] bg-white text-[#14181F] hover:border-[#0E1117] hover:bg-[#F4F4F5]"
        }`}
      >
        <span className="relative flex items-center">
          <ShieldCheck
            className={`h-4 w-4 ${tone === "dark" ? "text-[#8FE0B7]" : "text-[#157A4B]"}`}
            aria-hidden="true"
          />
          {hasResult && (
            <span
              className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#198754] ring-2 ${
                tone === "dark" ? "ring-[#0E1117]" : "ring-white"
              }`}
              aria-hidden="true"
            />
          )}
        </span>
        <span>Sesión</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 motion-reduce:transition-none ${
            tone === "dark" ? "text-[#A1A1AA]" : "text-[#4E5563]"
          } ${menuOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute top-12 right-0 z-40 w-64 rounded-2xl border border-[#E4E4E7] bg-white p-2 shadow-[0_18px_40px_-14px_rgba(14,17,23,0.22)]"
        >
          <p className="px-3 pt-1.5 pb-1 text-xs font-extrabold uppercase tracking-wider text-[#4E5563]">
            Continuidad sin cuenta
          </p>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpenRecoverCode();
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#14181F] transition-colors hover:bg-[#F6F3EC]"
          >
            <KeyRound className="h-4 w-4 shrink-0 text-[#157A4B]" aria-hidden="true" />
            <span>Recuperar con código</span>
          </button>

          {hasResult && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onExportJson();
              }}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#14181F] transition-colors hover:bg-[#F6F3EC]"
            >
              <Download className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
              <span>Guardar respaldo local</span>
            </button>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onTriggerImport();
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#14181F] transition-colors hover:bg-[#F6F3EC]"
          >
            <Upload className="h-4 w-4 shrink-0 text-[#0E1117]" aria-hidden="true" />
            <span>Importar avance</span>
          </button>

          <div className="my-1.5 border-t border-[#E2DBD0]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onClearSession();
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#8F2A09] transition-colors hover:bg-[#FFF1EB]"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Salir y borrar de esta PC</span>
          </button>

          <p className="px-3 pt-1.5 pb-1 text-xs leading-snug text-[#4E5563]">
            En PC compartida, borra al terminar. El avance local caduca solo en 24 h.
          </p>
        </div>
      )}
    </div>
  );
}
