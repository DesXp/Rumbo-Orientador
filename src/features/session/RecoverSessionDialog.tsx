"use client";

import React, { useState } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface RecoverSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRecovered: (result: OrientarResponse) => void;
}

export function RecoverSessionDialog({
  open,
  onOpenChange,
  onRecovered,
}: RecoverSessionDialogProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (cleaned.length < 20) {
      setError("Ingresa el código completo generado por Rumbo (26 caracteres).");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/sessions/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleaned }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        setError(data.error ?? "Código no encontrado o vencido.");
        return;
      }
      onRecovered(data.result as OrientarResponse);
      setCode("");
      onOpenChange(false);
      toast.success("Orientación recuperada correctamente.");
    } catch {
      setError("Error de conexión al recuperar el código.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#0E1117]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="text-lg font-bold text-[#0E1117]">
              Recuperar con código anónimo
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-[#4E5563]">
              Pega el código temporal generado en esta sesión piloto para reabrir tus 3 caminos (no guarda mensajes del chat). Si el servidor se reinició, usa «Importar avance» con tu respaldo local.
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="recover-code-input" className="sr-only">
              Código de recuperación
            </label>
            <input
              id="recover-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="RUMBO-XXXXXX-XXXXX-XXXXX-XXXXX-XXXXX"
              maxLength={42}
              className="min-h-11 w-full rounded-xl border border-[#CBC2B3] bg-[#F6F3EC] px-4 font-mono text-sm font-bold tracking-wider text-[#0E1117] placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-[#4E5563] focus:border-[#0E1117] focus:bg-[#FDFBF7] focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-semibold text-[#8F2A09]">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={loading}
              aria-busy={loading}
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{loading ? "Buscando..." : "Abrir orientación"}</span>
            </Button>
          </div>
        </form>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-[#0F5936]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>100% anónimo: sin correo, nombre ni contraseña.</span>
        </p>
      </DialogContent>
    </Dialog>
  );
}
