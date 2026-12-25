import crypto from "crypto";
import type { NextRequest } from "next/server";
import { loadDemoProfiles, loadOfficialCareers } from "@/lib/data-loader";
import { jsonApiResponse } from "@/lib/api-security";
import { getLlmTelemetrySnapshot } from "@/lib/llm-telemetry";

function hasValidDiagnosticsToken(req: NextRequest): boolean {
  const configured = process.env.HEALTH_DIAGNOSTICS_TOKEN?.trim();
  if (!configured || configured.length < 16) return false;

  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return false;
  const provided = authHeader.slice(7).trim();
  if (!provided) return false;

  const expectedHash = crypto.createHash("sha256").update(configured).digest();
  const providedHash = crypto.createHash("sha256").update(provided).digest();
  return crypto.timingSafeEqual(expectedHash, providedHash);
}

export async function GET(req: NextRequest) {
  if (!hasValidDiagnosticsToken(req)) {
    return jsonApiResponse({ status: "ok", ok: true }, 200);
  }

  const carreras = loadOfficialCareers();
  const perfiles = loadDemoProfiles();

  const configured = {
    gemini: Boolean(
      process.env.GEMINI_API_KEY && !/your_|dummy/i.test(process.env.GEMINI_API_KEY)
    ),
    openrouter: Boolean(
      process.env.OPENROUTER_API_KEY &&
        !/your_|dummy/i.test(process.env.OPENROUTER_API_KEY)
    ),
  };

  return jsonApiResponse(
    {
      status: "ok",
      ok: true,
      carrerasOficiales: carreras.length,
      perfilesFicticios: perfiles.length,
      proveedoresDisponibles: configured,
      fallbackDeterminista: true,
      telemetriaLlm: getLlmTelemetrySnapshot(),
    },
    200
  );
}
