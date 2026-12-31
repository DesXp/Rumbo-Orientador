# Mapa de Aprendizaje Frontend, Ecosistema UI (más allá de Tailwind) y Cómo Documentarlo

> **Para quién es esta guía:** para aprender con orden **qué herramientas existen realmente en el mundo UI/Frontend** (más allá de Tailwind CSS y daisyUI), saber **en qué capa va cada una**, distinguir **web vs. móvil**, y elegir **el mejor lugar para ir guardando tus apuntes y referencias** (Notion, Obsidian o Git `docs/`).

---

## 1. El mapa completo: ¿qué capas tiene una interfaz web?

Una página web moderna no usa "una sola herramienta": normalmente combina **4 capas**. Entender esto elimina el 90% de la confusión:

```mermaid
flowchart TD
  L1["1. Motor de estilos (CSS puro, CSS Modules, Tailwind, Panda CSS, Vanilla Extract)"]
  L2["2. Lógica y accesibilidad sin estilo (Radix UI, Base UI, React Aria, Headless UI)"]
  L3["3. Componentes visuales listos (shadcn/ui, daisyUI, Mantine, MUI, Ant Design)"]
  L4["4. Movimiento, gráficos e iconos (Motion, GSAP, Recharts, Lucide, Phosphor)"]
  L1 --> L2 --> L3 --> L4
```

*(**Rumbo Perú** usa: **Tailwind CSS v4** + **Radix UI** + **componentes estilo `shadcn/ui`** + **Motion** + **Lucide React**.)*

---

## 2. Más allá de Tailwind: ¿qué otras opciones existen en programación web?

Tailwind es muy popular hoy (y en el ecosistema React/Next.js + IA), pero **NO es el único camino**. Estas son las principales familias reales:

### A. Estilado sin Tailwind
| Familia | Herramientas reales | Qué son / en qué se diferencian | Cuándo elegirlas |
|---|---|---|---|
| **CSS puro moderno** | Grid, Flexbox, `@layer`, variables CSS, Container Queries, `@starting-style`, `appearance: base-select` | El lenguaje nativo del navegador. Hoy hace cosas que antes exigían librerías enteras. | Siempre conviene entender sus bases; ideal en proyectos ligeros o librerías propias. |
| **CSS Modules** *(nativo en Next.js)* | Archivos `*.module.css` | Clases CSS tradicionales, pero con nombres encapsulados por componente (no chocan entre archivos). | Equipos que prefieren escribir CSS clásico separado del JSX/HTML. |
| **Frameworks CSS semánticos** | [Bootstrap](https://getbootstrap.com/) · [Bulma](https://bulma.io/) · [Pico CSS](https://picocss.com/) · [Open Props](https://open-props.style/) | Clases listas (`navbar`, `btn`, `card`) o variables de diseño predefinidas sin usar Tailwind. | Prototipos rápidos, webs simples o HTML clásico sin React. |
| **CSS-in-JS / Zero-runtime** | [Vanilla Extract](https://vanilla-extract.style/) · [Panda CSS](https://panda-css.com/) · Styled Components / Emotion | Escribir estilos desde TypeScript con tipado estricto (las modernas compilan a CSS estático en *build*). | Sistemas de diseño grandes multi-marca donde TypeScript valida tokens. |

### B. Librerías de componentes "todo en uno" (con estilo propio, NO dependen de Tailwind)
| Librería | Qué ofrece | Ideal para |
|---|---|---|
| **[MUI (Material UI)](https://mui.com/)** | Componentes basados en Material Design de Google (muy completo y maduro). | Apps empresariales, sistemas internos y paneles administrativos. |
| **[Mantine](https://mantine.dev/)** | +100 componentes React pulidos (selects, fechas, filtros, notificaciones, tablas y gráficos). | Aplicaciones web completas donde quieres velocidad y buen diseño desde el día 1. |
| **[Ant Design](https://ant.design/)** | Componentes densos de nivel empresarial (tablas complejas, filtros, formularios masivos). | Backoffices, ERPs, sistemas bancarios o de gestión. |
| **[Chakra UI](https://chakra-ui.com/)** | Componentes React accesibles con props de estilo y buen soporte de temas claro/oscuro. | Apps React medianas que priorizan legibilidad del código JSX. |
| **[PrimeReact](https://primereact.org/)** | Gran colección empresarial con tablas filtrables, calendarios y editores listos. | Sistemas internos con muchos datos tabulares. |

### C. Primitivas *Headless* (solo comportamiento, foco, teclado y ARIA — cero diseño)
Te dan la "inteligencia" invisible de un modal, tabs, popover o dropdown; tú decides 100% cómo se ve:
- **[Radix UI](https://www.radix-ui.com/primitives)** *(la que ya usa Rumbo)*
- **[Base UI](https://base-ui.com/)** *(nueva generación de los creadores de MUI/Radix/Floating UI)*
- **[React Aria](https://react-spectrum.adobe.com/react-aria/)** *(Adobe; accesibilidad de referencia mundial)*
- **[Headless UI](https://headlessui.com/)** *(de los creadores de Tailwind CSS)*

### D. Ecosistema Tailwind (plugins, copiables y efectos visuales)
- **daisyUI** (`daisyui.com`): plugin de **clases CSS** (`btn`, `card`, `navbar`). Muy liviano, cero JS extra.
- **shadcn/ui** (`ui.shadcn.com`): **código fuente copiable** sobre Radix/Base UI + Tailwind. Eres dueño de cada línea.
- **coss ui / Flowbite / Preline / HeroUI**: alternativas visuales muy sólidas sobre Tailwind (`coss.com/ui`, `flowbite.com`, `preline.co`, `heroui.com`).
- **React Bits / Magic UI / Motion Primitives / Aceternity UI / Uiverse**: enfocadas en **animaciones, transiciones, hovers y efectos** sobre tu base.

### E. Animación, gráficos e iconos (independientes de Tailwind)
- **Animación:** [Motion](https://motion.dev/) *(usada en Rumbo)*, [GSAP](https://gsap.com/) (timelines/scroll complejos), [AutoAnimate](https://auto-animate.formkit.com/) (1 línea para animar listas/filtros).
- **Gráficos / datos:** [Recharts](https://recharts.org/), [Apache ECharts](https://echarts.apache.org/), [Observable Plot](https://observablehq.com/plot/).
- **Iconos:** [Lucide](https://lucide.dev/) *(usada en Rumbo)*, [Phosphor Icons](https://phosphoricons.com/), [Tabler Icons](https://tabler.io/icons).

---

## 3. Web vs. Android / iOS nativo (resumen rápido)

| Plataforma | Stack habitual | Equivalente a Tailwind / shadcn / daisyUI |
|---|---|---|
| **Web (PC + móvil + PWA)** | HTML/CSS, React, Next.js, Vue, Svelte | Tailwind CSS, daisyUI, shadcn/ui, Mantine, MUI, CSS puro |
| **App móvil multiplataforma (JS/TS)** | **React Native + Expo** | **NativeWind** (Tailwind móvil), **React Native Reusables** (estilo shadcn/ui), **Tamagui**, **Gluestack UI** |
| **Android nativo** | **Kotlin + Jetpack Compose** | **Material 3** (nativo de Google para Compose) |
| **Multiplataforma (Dart)** | **Flutter** | Widgets **Material 3** / **Cupertino** |

*(Tip: si ya sabes React + Tailwind, una **PWA** responsive o **React Native + Expo + NativeWind** es el salto más corto hacia Android.)*

---

## 4. Ruta recomendada para aprender sin abrumarte (4 etapas)

No intentes estudiar 20 librerías a la vez. Sigue este orden:

1. **Etapa 1 — Ojo UI/UX y vocabulario (1–2 semanas):**
   - Navega [The Component Gallery](https://component.gallery/) y [daisyUI](https://daisyui.com/components/) comparando un componente a la vez (ej. solo *tabs*, solo *dropdowns*, solo *cards*).
   - Aprende a nombrar cada pieza y sus 3 estados clave: **normal, vacío (`0` resultados) y activo**.
2. **Etapa 2 — Bases reales de layout (2–3 semanas):**
   - Practica **Flexbox, Grid, `aspect-ratio`, `object-position`, `sticky`, `min-w-0` y *mobile-first*** en [Tailwind Play](https://play.tailwindcss.com/).
   - *Regla de oro:* siempre prueba tu diseño en **`360px`, `768px` y `1280px`**.
3. **Etapa 3 — Componentes accesibles y estado en React (3–4 semanas):**
   - Domina `useState`, `useMemo`, `useRef` + cleanup, `aria-pressed`, `role="listbox"` / `tablist` y `Escape`.
   - Mira cómo resuelve [shadcn/ui](https://ui.shadcn.com/docs/components) o [Base UI](https://base-ui.com/) un modal y un dropdown real.
4. **Etapa 4 — Movimiento intencional y auditoría (continuo):**
   - Aprende qué **NO** animar, usa `transform`/`opacity`, `cubic-bezier(0.23, 1, 0.32, 1)` (< 250ms) y `prefers-reduced-motion` con [Easings.net](https://easings.net/), [Motion](https://motion.dev/) y [Animations.dev](https://animations.dev/).
   - Valida siempre con capturas reales y mediciones (`scrollWidth <= clientWidth`).

---

## 5. ¿Dónde guardar y documentar lo que aprendes?

No todo va en el mismo sitio. Usar **cada herramienta para su fuerte** te ahorrará desorden:

| Dónde | Para qué SÍ usarlo | Para qué NO usarlo |
|---|---|---|
| **Notion** *(Base de datos visual)* | **Tu biblioteca personal de inspiración y vocabulario:** capturas de pantallas que te gusten, enlaces (`daisyUI`, `React Bits`, `coss ui`), etiquetas (`filtros`, `navbar`, `mobile`, `efecto`), notas en tus palabras y columna *"¿Cuándo usarlo / evitarlo?"*. | No sirve para que la IA lea automáticamente las reglas de cada repo sin conectarlo antes. |
| **Obsidian** *(Archivos `.md` locales)* | **Tu "segundo cerebro" técnico:** apuntes rápidos, comparativas, enlaces entre conceptos (`[[aspect-ratio]]` → `[[CLS]]`), 100% tuyo, funciona offline y sin suscripción. | Menos visual que Notion si tu prioridad es ver una galería de tarjetas con capturas grandes. |
| **`docs/` dentro del repo (Git)** | **Decisiones y patrones propios del proyecto** (como [guia-redisenio-ui-y-patrones.md](file:///d:/Proyectos/Rumbo/Rumbo-Orientador/docs/guia-redisenio-ui-y-patrones.md), `SPEC.md`, `DESIGN.md`). | No llenarlo de apuntes personales de otros lenguajes o experimentos ajenos al proyecto. |
| **`.agents/skills/` o `/learn`** | **Reglas breves y ejecutables** para que la IA no repita errores en este repositorio (colores, nombres estándar, checks). | No convertir un `SKILL.md` en un libro largo de teoría. |

### Combinación ganadora recomendada
1. **Notion** para tu **catálogo visual personal de estudio** (1 base de datos llamada `UI & Frontend Vault` con vistas: *Galería visual*, *Por categoría* y *Por revisar*).
2. **`docs/` en Git** solo para las decisiones aplicadas en cada proyecto real (como ya hicimos aquí).
3. **`/learn` / `SKILL.md`** solo para las reglas cortas que quieras que la IA respete automáticamente.

---

## 6. Plantilla de 1 minuto para documentar cada término o herramienta

Copia esta ficha en **Notion** o **Obsidian** cada vez que descubras algo nuevo:

```markdown
### [Nombre del término / herramienta]
- **Categoría:** (Layout | Filtro | Navegación | Animación | Librería | Accesibilidad)
- **¿Qué es en 1 frase simple?:**
- **¿Qué problema resuelve?:**
- **Cuándo SÍ usarlo:**
- **Cuándo NO conviene / riesgo:**
- **Alternativas:**
- **Link interactivo para probar:**
- **Ejemplo real / captura donde lo vi o usé:**
```

---

## Documentos relacionados en este proyecto
- [guia-redisenio-ui-y-patrones.md](file:///d:/Proyectos/Rumbo/Rumbo-Orientador/docs/guia-redisenio-ui-y-patrones.md): registro específico de lo cambiado en Rumbo Perú, Antes vs. Después, diagnóstico y plantilla de prompts.
