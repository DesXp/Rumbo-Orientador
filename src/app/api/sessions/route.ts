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
import { sanitizePii } from "@/lib/security";
import {
  deleteAnonymousSession,
  saveAnonymousSession,
} from "@/lib/session-store";
import { OrientarResponseSchema, type OrientarResponse } from "@/lib/schemas";

const MAX_SAVE_BODY_BYTES = 48 * 1024;
const MAX_DELETE_BODY_BYTES = 2 * 1024;
const ALLOWED_METHODS = "POST, DELETE, OPTIONS";

const SaveSessionSchema = z
  .object({
    result: OrientarResponseSchema,
  })
  .strict();

const DeleteSessionSchema = z
  .object({
    code: z.string().min(8).max(48),
  })
  .strict();

function hasPiiInSessionResult(result: OrientarResponse): boolean {
  const freeTextFields = [
    result.introduccionEmpatica,
    result.resumenPerfil.ciudad,
    ...(result.resumenPerfil.interesesDeclarados ?? []),
    ...(result.resumenPerfil.fortalezasDeclaradas ?? []),
    ...(result.resumenPerfil.trazabilidadBase ?? []),
    ...result.rutas.flatMap((r) => [
      r.porQueEncaja,
      r.pasoWoop,
      ...r.trazabilidad,
    ]),
    ...(result.modoFamilia
      ? [result.modoFamilia.resumenPadres, result.modoFamilia.mensajeWhatsapp]
      : []),
  ];
  return freeTextFields.some((field) => sanitizePii(field).piiDetected);
}

export async function OPTIONS(req: NextRequest) {
  return corsPreflightResponse(req, ALLOWED_METHODS);
}

export async function POST(req: NextRequest) {
  const fallbackCorsHeaders = buildRestrictedCorsHeaders(req, ALLOWED_METHODS);
  try {
    const { jsonBody, corsHeaders, rateHeaders } = await enforceJsonApiGuard(req, {
      rateKeyPrefix: "sess-save",
      maxBodyBytes: MAX_SAVE_BODY_BYTES,
      methods: ALLOWED_METHODS,
      rateLimitMessage: "Demasiadas solicitudes seguidas. Espera un minuto.",
      tooLargeMessage: "Sesión demasiado grande.",
    });
    const responseHeaders = { ...corsHeaders, ...rateHeaders };

    const parsed = SaveSessionSchema.safeParse(jsonBody);
    if (!parsed.success) {
      throw new ApiRouteError(400, "Formato de sesión inválido.", responseHeaders);
    }

    // No persistir tarjetas de crisis ni estados sin rutas
    if (
      parsed.data.result.estado === "crisis_derivacion" ||
      parsed.data.result.rutas.length === 0
    ) {
      throw new ApiRouteError(
        400,
        "Por privacidad, solo se pueden guardar sesiones con rutas explorables.",
        responseHeaders
      );
    }

    if (hasPiiInSessionResult(parsed.data.result)) {
      throw new ApiRouteError(
        400,
        "Por privacidad, no se almacenan sesiones con datos personales.",
        responseHeaders
      );
    }

    const saved = await saveAnonymousSession(parsed.data.result);

    return jsonApiResponse(
      {
        code: saved.code,
        expiresAt: saved.expiresAt,
        modoAlmacenamiento: "memoria_temporal",
        notaPrivacidad:
          "Código temporal en memoria del servidor (modo piloto; puede reiniciarse). No guarda nombre, correo ni DNI. Para respaldo permanente, guarda tu copia local o reporte HTML.",
      },
      201,
      responseHeaders
    );
  } catch (err) {
    return handleApiRouteError(err, fallbackCorsHeaders);
  }
}

export async function DELETE(req: NextRequest) {
  const fallbackCorsHeaders = buildRestrictedCorsHeaders(req, ALLOWED_METHODS);
  try {
    const { jsonBody, corsHeaders, rateHeaders } = await enforceJsonApiGuard(req, {
      rateKeyPrefix: "sess-del",
      maxBodyBytes: MAX_DELETE_BODY_BYTES,
      methods: ALLOWED_METHODS,
      rateLimitMessage: "Demasiadas solicitudes seguidas. Espera un minuto.",
      tooLargeMessage: "Solicitud demasiado grande.",
    });
    const responseHeaders = { ...corsHeaders, ...rateHeaders };

    const parsed = DeleteSessionSchema.safeParse(jsonBody);
    if (!parsed.success) {
      throw new ApiRouteError(400, "Código inválido.", responseHeaders);
    }

    const deleted = await deleteAnonymousSession(parsed.data.code);
    return jsonApiResponse({ deleted }, 200, responseHeaders);
  } catch (err) {
    return handleApiRouteError(err, fallbackCorsHeaders);
  }
}
