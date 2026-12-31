# Seguridad y operación — Rumbo Vocacional IA

**Revisión del código:** 29 de diciembre de 2026

**Alcance:** prototipo web desplegable con Next.js, endpoints `/api/*`, proveedores Gemini/OpenRouter y fallback determinista. Este documento describe controles encontrados y brechas conocidas; no es una certificación de seguridad ni una garantía de cumplimiento legal.

## Para qué sirve este documento

Este archivo es una referencia para el equipo, mantenimiento y revisión del proyecto. **El chatbot desplegado no lee automáticamente `docs/SEGURIDAD.md`**: las instrucciones que recibe un modelo se construyen en `src/app/api/chat/route.ts` y `src/lib/llm-orchestrator.ts`. Para convertir un punto de esta guía en protección efectiva hay que implementarlo en servidor y cubrirlo con pruebas; agregar texto aquí por sí solo no cambia el comportamiento.

## Modelo y datos

- El producto está diseñado para estudiantes de secundaria y sus familias; no requiere cuenta para la experiencia principal.
- El catálogo que usa el motor contiene 40 carreras y 10 perfiles ficticios de demostración. No usar datos reales de menores para pruebas.
- El chat, la memoria compartida, el avance de misiones y la orientación se guardan localmente en el navegador con **caducidad automática de 24 horas** (`LOCAL_SESSION_TTL_MS` en `local-storage-ttl.ts`). Las listas públicas de IDs de carrera (`Me llama` y `Comparador`, sin datos personales) usan **caducidad de 7 días** (`CAREER_LIST_TTL_MS`) para continuidad en uso personal/móvil. El botón **"Salir y borrar de esta PC"** limpia de inmediato todas las claves `rumbo_*`. Cuando un proveedor de IA está configurado, los mensajes necesarios para responder pueden enviarse desde el servidor a ese proveedor; el sanitizador retira identificadores comunes, pero no garantiza anonimización perfecta.
- No existe una base de datos de usuarios. Los endpoints `/api/sessions*` guardan códigos temporales en **memoria RAM del proceso** (hasta **24 h** sin reinicios, sin garantía de persistencia entre reinicios/instancias serverless).

## Controles verificados en código

- **Secretos en servidor:** los endpoints leen claves con `process.env`; el ejemplo usa `.env.example` y `.env.local` está excluido por `.gitignore`. No se deben usar prefijos `NEXT_PUBLIC_` para secretos.
- **Estado de proveedores (`/api/health`):** públicamente devuelve únicamente `{ status: "ok", ok: true }` sin filtrar conteos internos, estado de llaves ni telemetría LLM. Los diagnósticos extendidos requieren `Authorization: Bearer <HEALTH_DIAGNOSTICS_TOKEN>` (comparación en tiempo constante con `crypto.timingSafeEqual`).
- **Middleware unificado y validación estricta:** `/api/orientar` (`32 KiB`), `/api/chat` (`16 KiB`), `POST /api/sessions` (`48 KiB`), `DELETE /api/sessions` (`2 KiB`) y `POST /api/sessions/recover` (`2 KiB`) comparten `enforceJsonApiGuard` con `OPTIONS` CORS restringido, `Retry-After: 60` en `429` y esquemas Zod estrictos (`.strict()` en `/api/sessions*`, incluyendo `OrientarResponseSchema` y rechazo `400` ante PII en campos de texto).
- **PII y texto no confiable:** `sanitizePii` (tope `640` chars) cubre correos, URLs (`http`/`www.`), celulares peruanos con/sin espacios/guiones/`+51`, DNIs de 8 dígitos o con puntos/guiones/espacios, nombres/colegios declarados (incluyendo minúsculas con autorreferencia), usuarios `@` y direcciones. En `/api/orientar` también se incluye `contexto.ciudad`. La sanitización cubre patrones comunes, no cualquier forma de dato personal.
- **Crisis:** `detectEmotionalCrisis` opera en 2 niveles (riesgo directo/primera persona/violencia de familia, pareja o docente vs. términos temáticos con exclusión de objetivos vocacionales preventivos) y revisa también `guidanceContext` en `/api/chat` y `contexto.ciudad` en `/api/orientar`.
- **Alcance del chat:** `getChatScopeRefusal` rechaza pedidos reconocibles de generación de código y extracción de prompt/secretos antes de invocar IA.
- **Respuestas del LLM:** `isNarrativeEthicallySafe` bloquea prescripciones y paráfrasis (*"debes/deberías estudiar"*, *"la carrera perfecta"*, *"tu mejor opción definitiva"*), porcentajes con `"compatibilidad"`/`"afinidad"`/`"coincidencia"`, enlaces `http`/`www.` y montos tanto en `"S/"` como en `"soles"` no autorizados. Además, `isChatReplyGrounded` valida las duraciones explícitas de carrera en años contra las rutas ancladas sin bloquear menciones de edad u horizonte.
- **Resiliencia:** `/api/chat` usa Gemini (`maxOutputTokens: 1400`) y luego OpenRouter (`max_tokens: 900`) con timeout de `9.5 s`; `/api/orientar` usa Gemini/OpenRouter (`900` tokens, timeout `6 s`) y ambos caen al motor determinista local.
- **Límites locales acotados en memoria:** `RATE_STORE` (`25 req/min`, máx. `2,000` entradas LRU), `chat-turn-tracker` (`15` turnos por sesión cliente + `180` turnos por IP cada `30 min`, máx. `2,000` entradas LRU por mapa, diseñado para no bloquear aulas escolares tras NAT), y `RESPONSE_CACHE` (`30 min`, máx. `200` entradas LRU).
- **Origen, IP y cabeceras:** `isTrustedOrigin` restringe `localhost`/`127.0.0.1` exclusivamente a `NODE_ENV !== "production"` e ignora `x-forwarded-host` forjable; `extractClientIp` prioriza `x-vercel-forwarded-for` y `x-real-ip` antes que `x-forwarded-for`; `next.config.ts` y `api-security.ts` unifican `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `HSTS (max-age=63072000; includeSubDomains; preload)`, `Permissions-Policy` estricto en `/api/*` y `Cache-Control: no-store`.
- **Importación local validada y WhatsApp sin teléfono:** `importSessionJson` exige máximo `64 KB`, validación estricta con `OrientarResponseSchema`, bloqueo de tarjetas de crisis y filtro PII antes de restaurar estado local; los enlaces de compartir usan siempre `https://wa.me/?text=...` sin pedir ni embeber números telefónicos.

## Brechas y límites que no se deben ocultar

1. **Limitación por instancia:** los contadores, la caché y los códigos temporales viven en memoria RAM. En funciones serverless pueden reiniciarse y no coordinarse entre instancias; no equivalen a un límite global anti-bot ni a una BD persistente.
2. **`Origin` ausente:** `isTrustedOrigin` acepta solicitudes sin `Origin` por compatibilidad con server-to-server/CLI. No es autenticación ni protección suficiente contra bots.
3. **Campos controlados por cliente en el prompt:** `ejesEtiquetas`, `routeReasons` e `history` se sanitizan con PII Shield, pero deben seguir tratándose como datos manipulables por el usuario.
4. **Verificación de salida parcial:** en `/api/chat`, las duraciones explícitas de carrera se contrastan contra las rutas ancladas, pero referencias numéricas generales fuera de frases de duración (edades, horizontes, comparaciones del sistema educativo) siguen admitiendo valores comunes.
5. **Detector de alcance y crisis por patrones:** aunque ampliados y probados con batería adversarial, los regex pueden pasar por alto paráfrasis/obfuscación inusuales o jerga nueva.
6. **Sin tope global de gasto ni CAPTCHA:** el rate limit actual no es un límite diario/global de consumo ni un servicio de mitigación de bots distribuidos.
7. **Cuotas y facturación no verificadas por `/api/health`:** confirmar uso, cuotas y facturación en los paneles de cada proveedor.

## Pruebas existentes y próximas pruebas

La suite automatizada en Vitest incluye:
- `tests/eval_benchmark.test.ts` (`P01–P10` en modo demo y conversacional, barrido SJT, alcance y contrafactual de género).
- `tests/api-chat.test.ts` (CORS, `403`, `400`, `413`, `429` + `Retry-After`, PII, crisis, prompt injection y fallback).
- `tests/api-routes-and-sessions.test.ts` (middleware unificado, esquema estricto de `/api/sessions`, Crockford lookalikes, `/api/health` mínimo vs. token).
- `tests/security-hardening.test.ts` (batería adversarial `>= 30` frases de riesgo y `>= 20` benignas, bypasses PII/`ciudad`/ética, `isTrustedOrigin` en producción, cotas LRU, anti-evasión de 15 turnos, TTL 24 h y WhatsApp sin teléfono).
- `tests/family-budget.test.ts`, `tests/student-memory.test.ts`, `tests/evidence-explorer.test.ts`, `tests/llm-orchestrator.test.ts`, `tests/llm-telemetry.test.ts` y políticas de modelos.

## Cuotas, configuración e incidentes

- El resultado de `/api/health` no permite afirmar “sin facturación”, “saldo disponible” o “clave operativa”. Confirmar uso, cuotas y facturación en los paneles de cada proveedor.
- Para desactivar llamadas externas en Vercel, quitar las variables de todos los proveedores activos (`GEMINI_API_KEY`, `OPENROUTER_API_KEY` y cualquier integración futura) del entorno correspondiente y crear un nuevo deployment. Quitar solo Gemini no desactiva una eventual ruta de OpenRouter.
- Si una clave se expone, revocarla/rotarla inmediatamente en el proveedor y actualizar el entorno de despliegue. Reescribir Git no invalida una clave filtrada.
- Para una evaluación red-team, limitar el alcance a un Preview propio, usar datos ficticios y cuotas controladas. No realizar ráfagas automatizadas ni pruebas de carga contra servicios con claves reales sin límites y autorización operativa definidos.

## Uso de este documento por asistentes de código

Un asistente de código puede leer esta guía durante una tarea de revisión o modificación del repositorio si se le proporciona como contexto. Eso no implica que el chatbot Rumbo en producción la lea. Mantener sincronizados los controles documentados con el código y las pruebas; si hay discrepancias, el comportamiento ejecutado se determina por el código y la infraestructura configurada.
