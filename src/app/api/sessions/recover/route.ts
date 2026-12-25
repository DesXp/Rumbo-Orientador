import { NextRequest } from "next/server";
import { z } from "zod";
import {
  ApiRouteError,
  buildRestrictedCorsHeaders,
  corsPreflightResponse,
  enforceJsonApiGuard,
  handleApiRouteError,
  jsonApiResponse,
} from "@/lib/api-security";
import { recoverAnonymousSession } from "@/lib/session-store";

const MAX_BODY_BYTES = 2 * 1024;
const ALLOWED_METHODS = "POST, OPTIONS";

const RecoverSchema = z
  .object({
    code: z.string().min(20).max(48),
  })
  .strict();

export async function OPTIONS(req: NextRequest) {
  return corsPreflightResponse(req, ALLOWED_METHODS);
}

export async function POST(req: NextRequest) {
  const fallbackCorsHeaders = buildRestrictedCorsHeaders(req, ALLOWED_METHODS);
  try {
    const { jsonBody, corsHeaders, rateHeaders } = await enforceJsonApiGuard(req, {
      rateKeyPrefix: "sess-rec",
      maxBodyBytes: MAX_BODY_BYTES,
      methods: ALLOWED_METHODS,
      rateLimitMessage:
        "Demasiados intentos. Espera un minuto e intenta de nuevo.",
      tooLargeMessage: "Solicitud demasiado grande.",
    });
    const responseHeaders = { ...corsHeaders, ...rateHeaders };

    const parsed = RecoverSchema.safeParse(jsonBody);
    if (!parsed.success) {
      throw new ApiRouteError(
        400,
        "Ingresa el código completo generado por Rumbo (26 caracteres).",
        responseHeaders
      );
    }

    const record = await recoverAnonymousSession(parsed.data.code);
    if (!record) {
      throw new ApiRouteError(
        404,
        "Código no encontrado, vencido o reiniciado en esta sesión piloto. Si guardaste tu respaldo local, puedes importarlo desde el menú superior.",
        responseHeaders
      );
    }

    return jsonApiResponse(
      {
        savedAt: record.savedAt,
        result: record.result,
      },
      200,
      responseHeaders
    );
  } catch (err) {
    return handleApiRouteError(err, fallbackCorsHeaders);
  }
}
