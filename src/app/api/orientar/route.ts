import { NextRequest } from "next/server";
import { orchestrateGuidance } from "@/lib/llm-orchestrator";
import { OrientarInputSchema } from "@/lib/schemas";
import {
  ApiRouteError,
  buildRestrictedCorsHeaders,
  corsPreflightResponse,
  enforceJsonApiGuard,
  handleApiRouteError,
  jsonApiResponse,
} from "@/lib/api-security";

const MAX_BODY_BYTES = 32 * 1024;

export async function OPTIONS(req: NextRequest) {
  return corsPreflightResponse(req, "POST, OPTIONS");
}

export async function POST(req: NextRequest) {
  const fallbackCorsHeaders = buildRestrictedCorsHeaders(req, "POST, OPTIONS");
  try {
    const { jsonBody, corsHeaders, rateHeaders } = await enforceJsonApiGuard(req, {
      rateKeyPrefix: "orientar",
      maxBodyBytes: MAX_BODY_BYTES,
      methods: "POST, OPTIONS",
      rateLimitMessage:
        "Has realizado varias consultas muy seguidas. Espera un minuto e inténtalo de nuevo.",
      tooLargeMessage: "La solicitud excede el tamaño máximo permitido.",
    });
    const responseHeaders = { ...corsHeaders, ...rateHeaders };

    const parsed = OrientarInputSchema.safeParse(jsonBody);
    if (!parsed.success) {
      return jsonApiResponse(
        {
          error: "Algunos campos de la consulta no son válidos.",
          detalles: parsed.error.issues.map((i) => i.message).slice(0, 4),
        },
        400,
        responseHeaders
      );
    }

    try {
      const result = await orchestrateGuidance(parsed.data);
      return jsonApiResponse(result, 200, responseHeaders);
    } catch {
      throw new ApiRouteError(
        500,
        "Ocurrió un error interno al generar la orientación. Intenta nuevamente.",
        responseHeaders
      );
    }
  } catch (err) {
    return handleApiRouteError(err, fallbackCorsHeaders);
  }
}
