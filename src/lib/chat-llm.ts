import { isNarrativeEthicallySafe } from "@/lib/security";
import type { CareerCsvRow, CareerEnrichment } from "@/lib/schemas";
import { resolveFreeOpenRouterModel } from "@/lib/openrouter-model-policy";
import { resolveGeminiFreeModelCandidates } from "@/lib/gemini-model-policy";
import {
  classifyFetchError,
  recordLlmFailure,
  recordLlmSuccess,
} from "@/lib/llm-telemetry";
import {
  buildGroundedChatPrompts,
  type ChatAudienceMode,
  type ChatTurnIntent,
  type ChatViewMode,
} from "@/lib/chat-grounding";
import {
  isValidConfiguredKey,
  normalizeText as normalizeChatText,
} from "@/lib/utils";

const LLM_PROVIDER_TIMEOUT_MS = 9500;

export function isChatReplyGrounded(
  text: string,
  params: {
    intent: ChatTurnIntent;
    catalogMatchStatus: "matched" | "no_match" | "needs_interest" | "not_searched";
    allCareers: CareerCsvRow[];
    allowOutsideCatalogIdeas: boolean;
    routes: CareerCsvRow[];
    ciudad?: string;
    allowedAmounts: number[];
    allowedYears: number[];
    limaMentionedByUser: boolean;
  }
): boolean {
  if (!isNarrativeEthicallySafe(text, params.allowedAmounts)) return false;
  const normalizedReply = normalizeChatText(text);
  const allowedCareerIds = new Set(params.routes.map((career) => career.id));
  const allowedCareerNames = params.routes.map((career) =>
    normalizeChatText(career.nombre)
  );
  const ambiguousSingleWordCareers = new Set([
    "ciberseguridad",
    "educacion",
    "derecho",
    "economia",
    "administracion",
    "contabilidad",
    "marketing",
    "gastronomia",
  ]);
  const escapeRegex = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Evita confundir nombres de entidades oficiales peruanas con una recomendación de carrera no anclada
  const normalizedOriginalForCareerCheck = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(
      /\b(?:Escuelas?\s+de\s+Educacion\s+Superior(?:\s+Pedagogica)?|Ministerio\s+de\s+Educacion|Educacion\s+Superior(?:\s+Pedagogica)?|Educacion\s+Basica|Derechos\s+Humanos)\b/gi,
      "entidad oficial"
    );

  const unanchoredOfficialCareer = params.allCareers.some((career) => {
    if (allowedCareerIds.has(career.id)) return false;
    const normName = normalizeChatText(career.nombre);
    if (
      allowedCareerNames.some((allowedName) =>
        allowedName.includes(normName)
      )
    ) {
      return false;
    }
    const escaped = escapeRegex(normName);
    const boundaryRx = new RegExp(
      `(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`
    );
    if (!boundaryRx.test(normalizedReply)) return false;
    if (!ambiguousSingleWordCareers.has(normName)) return true;

    const careerPhraseRx = new RegExp(
      `(?:carrera\\s+de\\s+|estudiar\\s+|opciones?\\s+como\\s+|•\\s*\\*\\*)${escaped}|${escaped}\\s*\\(`,
      "i"
    );
    const midSentenceCapitalizedRx = new RegExp(
      `(?<![.!?¿¡\\n]\\s)(?:\\s|^)${escapeRegex(
        career.nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      )}(?=$|[^A-Za-z0-9])`
    );
    return (
      careerPhraseRx.test(normalizedOriginalForCareerCheck) ||
      midSentenceCapitalizedRx.test(normalizedOriginalForCareerCheck)
    );
  });
  if (
    (params.intent !== "general" || params.allowOutsideCatalogIdeas) &&
    unanchoredOfficialCareer
  ) {
    return false;
  }

  if (
    params.intent === "interest_share" &&
    /\b(te recomiendo|te sugiero|podrias estudiar|una carrera (?:podria|que podrias)|carreras? como|las carreras son|opciones (?:son|serian|podrian ser)|profesiones como)\b/i.test(
      normalizedReply
    )
  ) {
    return false;
  }
  if (
    params.catalogMatchStatus === "no_match" &&
    !params.allowOutsideCatalogIdeas &&
    /\b(te recomiendo|te sugiero|podrias estudiar|una carrera (?:podria|que podrias)|carreras? como|opciones? (?:son|serian|podrian ser)|algunas carreras (?:son|podrian ser)|profesiones como)\b/i.test(
      normalizedReply
    )
  ) {
    return false;
  }
  if (
    params.allowOutsideCatalogIdeas &&
    params.routes.length === 0 &&
    /(?:S\/\s*[\d,.]+|(?:dura|duraci[oó]n|carrera\s+de|programa\s+de)\s+\d+\s*(?:a[ñn]os?|meses?)|\(\s*\d+\s*a[ñn]os?\b)/i.test(
      text
    )
  ) {
    return false;
  }
  // Bloquear asunción no confirmada de Lima cuando el estudiante nunca la mencionó
  if (!params.ciudad && !params.limaMentionedByUser && /\b(?:desde|en)\s+Lima\b/i.test(text)) {
    return false;
  }

  // Validar duraciones explícitas de carrera contra los años oficiales de las rutas ancladas
  const explicitDurationPatterns = [
    /(?:dura(?:n|ci[oó]n(?:\s+de)?)?|toma(?:n)?|extensi[oó]n\s+de)\s+(\d{1,2})\s*a[ñn]os?\b/gi,
    /\(\s*(\d{1,2})\s*a[ñn]os?\b/gi,
    /(?:carrera|programa)\s+de\s+(\d{1,2})\s*a[ñn]os?\b/gi,
  ];
  const validCatalogDurations = new Set([3, 4, 5, 6, 7]);
  for (const rx of explicitDurationPatterns) {
    for (const m of text.matchAll(rx)) {
      const y = Number(m[1]);
      const matchIndex = m.index ?? 0;
      const surrounding = normalizeChatText(
        text.slice(Math.max(0, matchIndex - 36), matchIndex + m[0].length + 24)
      );
      const isGenericSystemContrast =
        /\b(tecnic\w*|instituto|iest|eest|universi\w*|eesp|pedagog\w*|convalid\w*)\b/.test(
          surrounding
        ) &&
        !m[0].startsWith("(") &&
        !/^dura/i.test(m[0]);
      const allowedSeven =
        y === 7 &&
        (params.allowedYears.includes(7) || normalizedReply.includes("medicina"));

      if (params.routes.length > 0) {
        const isAllowedForRoutes =
          params.allowedYears.includes(y) ||
          allowedSeven ||
          (isGenericSystemContrast && validCatalogDurations.has(y));
        if (!isAllowedForRoutes) {
          return false;
        }
      } else if (!validCatalogDurations.has(y)) {
        return false;
      }
    }
  }

  const yearMatches = text.matchAll(/\b(\d{1,2})\s*a[ñn]os?\b/gi);
  for (const m of yearMatches) {
    const y = Number(m[1]);
    const allowedSeven =
      y === 7 &&
      (params.allowedYears.includes(7) || normalizedReply.includes("medicina"));
    if (
      !params.allowedYears.includes(y) &&
      !allowedSeven &&
      ![1, 2, 3, 4, 5, 6, 8, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 24, 60].includes(y)
    ) {
      return false;
    }
  }
  return true;
}

export async function tryLlmGroundedChatReply(params: {
  sanitizedQuestion: string;
  intent: ChatTurnIntent;
  activeInterestLabels: string[];
  catalogMatchStatus: "matched" | "no_match" | "needs_interest" | "not_searched";
  allCareers: CareerCsvRow[];
  allowOutsideCatalogIdeas: boolean;
  viewMode: ChatViewMode;
  audience: ChatAudienceMode;
  guidanceContext: string;
  studentMemorySummary: string;
  history: { role: "user" | "agent"; text: string }[];
  routes: CareerCsvRow[];
  enrichmentMap: Record<string, CareerEnrichment>;
  ejesEtiquetas: string[];
  routeReasons: { id: string; reasons: string[] }[];
  ciudad?: string;
  presupuestoMensual?: number;
  allowedAmounts: number[];
  allowedYears: number[];
}): Promise<{ reply: string; provider: "gemini" | "openrouter" } | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (!isValidConfiguredKey(geminiKey) && !isValidConfiguredKey(openRouterKey)) {
    return null;
  }

  const { systemPrompt, userPrompt } = buildGroundedChatPrompts(params);
  const limaMentionedByUser = /\blima\b/i.test(
    `${params.ciudad ?? ""} ${params.sanitizedQuestion} ${params.studentMemorySummary} ${params.guidanceContext} ${params.history.map((h) => h.text).join(" ")}`
  );

  const isGrounded = (text: string): boolean =>
    isChatReplyGrounded(text, { ...params, limaMentionedByUser });

  const isTruncatedReply = (text: string, finishReason?: string): boolean => {
    if (finishReason === "MAX_TOKENS" || finishReason === "length") {
      return true;
    }
    const trimmed = text.trim();
    if (trimmed.length < 15) return false;
    // Detecta corte abrupto a mitad de palabra/frase (sin puntuación terminal ni cierre)
    if (!/[.!?…)"»\]*]$/.test(trimmed)) {
      const lastWord = trimmed.split(/\s+/).pop() ?? "";
      if (lastWord.length > 0 && /^[a-záéíóúñ]+$/i.test(lastWord)) {
        return true;
      }
    }
    return false;
  };

  // 1. Proveedor primario: Google Gemini API
  if (isValidConfiguredKey(geminiKey)) {
    const models = resolveGeminiFreeModelCandidates(process.env.GEMINI_MODEL);
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey.trim(),
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: userPrompt }] }],
              generationConfig: { temperature: 0.45, maxOutputTokens: 1400 },
            }),
            signal: AbortSignal.timeout(LLM_PROVIDER_TIMEOUT_MS),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: {
              finishReason?: string;
              content?: { parts?: { text?: string; thought?: boolean }[] };
            }[];
          };
          const candidate = data.candidates?.[0];
          const text = candidate?.content?.parts
            ?.filter((p) => !p.thought && typeof p.text === "string")
            .map((p) => p.text ?? "")
            .join("")
            .trim();
          if (!text) {
            recordLlmFailure({
              provider: "gemini",
              endpoint: "chat",
              model,
              reason: "empty_response",
            });
          } else if (
            isTruncatedReply(text, candidate?.finishReason) ||
            !isGrounded(text)
          ) {
            recordLlmFailure({
              provider: "gemini",
              endpoint: "chat",
              model,
              reason: "guardrail_rejected",
            });
          } else {
            recordLlmSuccess({ provider: "gemini", endpoint: "chat" });
            return { reply: text, provider: "gemini" };
          }
        } else {
          recordLlmFailure({
            provider: "gemini",
            endpoint: "chat",
            model,
            reason: "http_error",
            statusCode: res.status,
          });
        }
      } catch (err) {
        recordLlmFailure({
          provider: "gemini",
          endpoint: "chat",
          model,
          reason: classifyFetchError(err),
        });
        // Probar siguiente modelo gratuito de Gemini o caer a OpenRouter
      }
    }
  }

  // 2. Respaldo gratuito: OpenRouter free router o un ID explícito :free
  if (isValidConfiguredKey(openRouterKey)) {
    const model = resolveFreeOpenRouterModel(process.env.OPENROUTER_MODEL);
    if (model) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openRouterKey.trim()}`,
            "HTTP-Referer": "https://rumbo-vocacional.vercel.app",
            "X-Title": "Rumbo Vocacional IA - HACKCIS UNI 2026",
          },
          body: JSON.stringify({
            model,
            temperature: 0.45,
            max_tokens: 900,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
          signal: AbortSignal.timeout(LLM_PROVIDER_TIMEOUT_MS),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: {
              finish_reason?: string;
              message?: { content?: string };
            }[];
          };
          const choice = data.choices?.[0];
          const text = choice?.message?.content?.trim();
          if (!text) {
            recordLlmFailure({
              provider: "openrouter",
              endpoint: "chat",
              model,
              reason: "empty_response",
            });
          } else if (
            isTruncatedReply(text, choice?.finish_reason) ||
            !isGrounded(text)
          ) {
            recordLlmFailure({
              provider: "openrouter",
              endpoint: "chat",
              model,
              reason: "guardrail_rejected",
            });
          } else {
            recordLlmSuccess({ provider: "openrouter", endpoint: "chat" });
            return { reply: text, provider: "openrouter" };
          }
        } else {
          recordLlmFailure({
            provider: "openrouter",
            endpoint: "chat",
            model,
            reason: "http_error",
            statusCode: res.status,
          });
        }
      } catch (err) {
        recordLlmFailure({
          provider: "openrouter",
          endpoint: "chat",
          model,
          reason: classifyFetchError(err),
        });
        // Sin respaldo pago: usar respuesta determinista anclada
      }
    }
  }

  return null;
}
