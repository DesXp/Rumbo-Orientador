---
name: rumbo-ui-guardian
description: Reglas estrictas anti-slop v4 (Editorial Atlas) y verificación obligatoria cada vez que se edite la interfaz visual (src/components/ o src/app/) de Rumbo Vocacional IA.
---
# Rumbo UI Guardian v4 (Editorial Atlas · Anti-Slop & Gobernanza Visual)

Usa siempre este protocolo antes y después de cualquier cambio en `src/components/` o `src/app/`:

1. **Cambio quirúrgico y modular:** Edita solo los bloques necesarios; mantén cada archivo UI por debajo de 500–620 líneas y respeta la frontera Server/Client de Next.js 15 (`"use client"` solo en islas interactivas).
2. **Estética oficial "Rumbo Editorial Atlas v4.0" (`DESIGN.md` y `DESIGN.md#7-reglas-de-gobernanza-visual`):**
   - Modo diurno editorial con contraste WCAG AA/AAA: Obsidian Ink `#0E1117` (Plan A y bandas oscuras), lienzo Warm Cotton Paper `#F6F3EC`, tarjetas `#FDFBF7` con borde `#E2DBD0`, tinta `#14181F` y secundario mínimo `#4E5563`, CTA Terracotta Coral `#D94B1E` (`#B83B12` hover, labio `#8F2A09`, Plan C), Andean Forest `#157A4B`/`#0F5936` (Plan B, progreso y pública sin pensión), Ámbar `#D97706`/`#92400E` (alertas).
   - Evitar regresión a la paleta heredada v3 (`#0B1B3A`, `#F8FAFC`, `#F25C1F`, `slate-*`).
   - Cinética ágil (`motion/react`, solo `transform`/`opacity`, respetando `prefers-reduced-motion`) y botones táctiles (`border-b-4`, hundimiento `2px`).
   - 3 voces tipográficas auto-hospedadas (`@fontsource/bricolage-grotesque`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`) + `tabular-nums` en montos `S/` y años.
3. **Prohibiciones estrictas Anti-Slop:**
   - Cero gradientes en texto (`bg-clip-text text-transparent`), cero morado/neón en fondo oscuro, cero `Sparkles` / `✨` decorativos, cero *over-pilling*, cero tarjetas anidadas, cero *spinners* genéricos `"Cargando..."`.
   - Cero librerías rotas/deprecadas en React 19 / Tailwind v4: prohibido instalar `html2canvas`, `tailwindcss-animate`, `vaul`, `three` o `elements.ai-sdk.dev`.
   - Cero `dangerouslySetInnerHTML` / `.innerHTML` y cero lenguaje prescriptivo (*"tu carrera ideal es"*).
4. **Privacidad Zero-PII, Sin Login y Contexto Peruano:**
   - Sin login ni cuentas de menores; continuidad 100% local (`localStorage` con TTL 24 h + Exportar/Importar `.json` validado con Zod + PNG/PDF/WhatsApp `wa.me/?text=`) y botón fijo **"Salir y borrar de esta PC"**.
   - `<html lang="es">`, único `<h1>`, 100% inputs/selects con `<label>` o `aria-label`, costos en `S/`, alerta mudanza `~S/ 1,260/mes`, licenciamiento MINEDU/SUNEDU y protocolo Línea 113 op. 5 / Línea 100.
5. **Verificación obligatoria post-cambio:**
   - Correr `npm run lint` y `npm run ui:guard` (audita reglas + paquetes prohibidos + `tsc --noEmit` + `vitest`).
   - Revisar `git diff --stat` y validar en Playwright (`360px`, `768px`, `1280px`) cuando cambie el layout.
