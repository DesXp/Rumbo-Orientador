# Changelog

Todos los cambios relevantes de **Rumbo Vocacional IA** se documentan en este archivo.

## [Unreleased]

### Mejorado
- Configuración funcional de `npm run lint` con ESLint 9 y `eslint-config-next`, integrada al flujo de CI en `.github/workflows/ci.yml`.
- Endurecimiento de seguridad y validación: validación estricta con `OrientarResponseSchema` y tope de tamaño en `importSessionJson`, validación contextual de duración en años en `isChatReplyGrounded`, preferencia de `x-vercel-forwarded-for`/`x-real-ip` en `extractClientIp` y unificación de cabeceras HSTS/Permissions-Policy entre `next.config.ts` y `api-security.ts`.
- Resiliencia y SEO de Next.js App Router: agregados `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` y `src/app/opengraph-image.tsx`.
- Higiene del repositorio: añadidos `.gitattributes`, `.editorconfig`, `.nvmrc`, `"engines"` en `package.json` y variables opcionales faltantes en `.env.example`.
- Sincronización de `scripts/ui-guard.mjs` y documentación de interfaz (actualmente integrada en `DESIGN.md` y `docs/SPEC.md`), junto con `AGENTS.md`, `docs/SEGURIDAD.md`, `docs/UI-REQUIREMENTS.md` y `.agents/skills/rumbo-ui-guardian/SKILL.md` con Editorial Atlas v4.0 y el cuestionario exprés de 5 pasos.

### Eliminado
- 4 dependencias sin uso (`recharts`, `@radix-ui/react-progress`, `@radix-ui/react-tabs`, `@radix-ui/react-tooltip`).
- Componente huérfano `src/components/rumbo/CatalogComparatorDialog.tsx` y 10 assets sin referencias en `public/` (~4.44 MB).

## [1.0.0] — 2026-12

### Agregado
- Sistema de diseño **Editorial Atlas v4.0** (Obsidian Ink, Warm Cotton Paper, Terracotta Coral, Andean Forest) con 3 tipografías auto-hospedadas offline.
- Cuestionario exprés de 5 pasos (~2 min), **Pulso Vivo** en tiempo real y refinamiento opcional con notas en resultados.
- Motor determinista neuro-simbólico sobre 40 carreras oficiales (`C01–C40`) + 10 perfiles ficticios (`P01–P10`) en `/demo` + 3 perfiles sintéticos.
- Chat contextual grounded con pizarra interactiva Estudiante/Familia, simulador de situación real y respaldo determinista sin API keys.
- Páginas estáticas dedicadas `/carreras/[id]` con mapa visual spider SVG, recursos curados, becas y exportación WhatsApp/HTML/PDF.
- Privacidad sin registro ni login, TTL de 24 h en `localStorage`, PII Shield pre-LLM y Circuit-Breaker de crisis emocional (Línea 113 op. 5 / Línea 100).
