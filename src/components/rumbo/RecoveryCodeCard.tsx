"use client";

import React, { useState } from "react";
import { Check, Copy, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface RecoveryCodeCardProps {
  result: OrientarResponse;
}

/**
 * Continuidad anónima temporal en memoria del servidor (modo piloto, sin cuenta).
 */
export function RecoveryCodeCard({ result }: RecoveryCodeCardProps) {
  const [code, setCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleGenerateCode() {
    setSaving(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo generar el código.");
        return;
      }
      setCode(data.code);
      toast.success("Código temporal creado en esta sesión piloto.");
    } catch {
      toast.error("Error de conexión al generar el código.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Código copiado al portapapeles.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("No se pudo copiar automáticamente.");
    }
  }

  const segments = code ? code.split("-") : [];

  return (
    <Card className="no-print border-[#CBC2B3] bg-[#FDFBF7]">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#0E1117]">
                Código anónimo temporal (sin cuenta)
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4E5563]">
                Genera un código temporal para reabrir tus 3 rutas (no guarda el historial del chat). En este piloto vive en memoria temporal del servidor y puede reiniciarse; para conservarlo siempre, descarga tu respaldo local o reporte HTML.
              </p>
            </div>
          </div>

          {!code && (
            <Button
              variant="secondary"
              size="sm"
              disabled={saving}
              aria-busy={saving}
              onClick={handleGenerateCode}
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{saving ? "Generando..." : "Generar código"}</span>
            </Button>
          )}
        </div>

        {code && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#157A4B]/30 bg-[#EAF7F0] p-4">
            <div className="flex flex-wrap items-center gap-2" aria-label="Código de recuperación">
              {segments.map((seg, idx) => (
                <span
                  key={`${seg}-${idx}`}
                  className="rounded-xl border border-[#CBC2B3] bg-[#FDFBF7] px-3 py-1.5 font-mono text-base font-extrabold tracking-widest text-[#0E1117] shadow-xs"
                >
                  {seg}
                </span>
              ))}
            </div>

            <Button variant="success" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copiado" : "Copiar código"}</span>
            </Button>
          </div>
        )}

        <div className="rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] px-3.5 py-2.5 text-xs leading-relaxed text-[#92400E]">
          <strong>Almacenamiento temporal de sesión piloto:</strong> este código vive solo en memoria del servidor (máx. 24 h) y puede expirar si la instancia se reinicia. Para guardar tus rutas de forma permanente, usa <strong>«Guardar respaldo local»</strong> en el menú <strong>Sesión</strong>.
        </div>

        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5936]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>100% anónimo: no almacena tu nombre, DNI, correo ni el historial del chat.</span>
        </p>
      </CardContent>
    </Card>
  );
}
