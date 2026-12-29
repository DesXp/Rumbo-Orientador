# Reglas de Diseño UI/UX y Copy — Rumbo Vocacional IA

Aplica a cualquier edición en `src/app/`, `src/components/` o `src/lib/career-ui-meta.ts`.

## 1. Sistema de Diseño Unificado — *Rumbo Editorial Atlas* (`DESIGN.md` v4.0)
- **Colores estrictos (sin deriva a Navy `#0B1B3A`, Slate `#F8FAFC`/`#E2E8F0`/`#475569` ni Teal clínico `#0F766E`):**
  - Primario / Estructura / Bandas oscuras / Botones IA / **Plan A**: **Obsidian Ink** `#0E1117` (profundo `#090C11`, hover `#1F2937`, suave `#EFEAE0`, texto sobre oscuro `#FDFBF7` / `#D6D0C4`).
  - Acento Único de Acción / CTA principal / **Plan C**: **Terracotta Coral** `#D94B1E` (hover `#B83B12`, labio inferior `#8F2A09`, fondo suave `#FFF1EB`).
  - Éxito / Progreso / **"Opción pública gratuita"** / WhatsApp / **Plan B**: **Andean Forest** `#157A4B` (hover/tinta `#0F5936`, suave `#EAF7F0`, acento sobre oscuro `#8FE0B7`).
  - Papel editorial y tinta: tarjeta `#FDFBF7`, lienzo `#F6F3EC`, sutil `#EFEAE0`, borde `#E2DBD0` (fuerte `#CBC2B3`), tinta `#14181F`, texto secundario mínimo `#4E5563`.
  - *(Alertas preventivas conservan ámbar semántico `#FFFBEB`/`#D97706`/`#92400E`/`#78350F`.)*
- **Tipografía (3 voces auto-hospedadas `@fontsource/*`, 100% offline):**
  - Titulares (`h1`–`h4`, `.font-display`): `Bricolage Grotesque` (`600–800`).
  - Cuerpo y UI (`--font-sans`): `Plus Jakarta Sans` (`400–800`). Cuerpo mínimo **`16px`**, texto auxiliar **`14px`**, nada menor a `12px`.
  - Datos y cifras oficiales (`.font-data` + `tabular-nums`): `JetBrains Mono` (`500–700`) en montos `S/`, porcentajes, contadores y años.
- **Geometría, atmósfera y cinética (`emil-design-eng` + `motion/react`):**
  - Tarjetas `rounded-[20px]` con 1 sombra cálida (`rgba(14,17,23,0.08)`) y máximo 1 nivel de borde; botones `rounded-xl` con labio táctil `border-b-4` y altura mínima `44–48px`; chips `rounded-full`.
  - Curvas `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, hover encapsulado en `@media (hover: hover) and (pointer: fine)`, atmósfera topográfica `RumboAtmosphere`, y respeto estricto a `prefers-reduced-motion` y `@media print`.
  - Reutilizar `src/components/ui/*` (`shadcn/ui`) y `src/components/rumbo/*`.

## 2. UX Writing (Cero Jerga Técnica en la Interfaz)
- **Prohibido mostrar al usuario final:** `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `Living Breadcrumb`, `Audit Trail`, `perfil demo P0X`, `100% CSV`, `sin dependencia externa`, códigos `C01–C40`.
- **Usar lenguaje cercano en Perú:** *"Sin registro, tus datos no se guardan"*, *"Basado en datos oficiales del MINEDU y SUNEDU"*, *"Opción pública gratuita disponible · En privada: hasta S/ X/mes"* o *"Sin opción pública"*.
- Los 10 perfiles ficticios de evaluación (`P01`–`P10`) y los 3 perfiles sintéticos propios (`S01`–`S03`) viven exclusivamente en `/demo` (nunca en la landing `/`).

## 3. Guardrails de Seguridad y Dependencias (Auditados por `npm run ui:guard`)
- Cero `Sparkles` (`lucide-react`) y cero emojis `✨`.
- Cero textos con gradiente (`bg-clip-text text-transparent`), cero paleta morada/neón, cero spinners genéricos `"Cargando..."`.
- Prohibido instalar `html2canvas`, `tailwindcss-animate`, `vaul` o `three`. Prohibido usar `dangerouslySetInnerHTML` o `.innerHTML`.
