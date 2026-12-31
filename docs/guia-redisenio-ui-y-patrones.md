# Guía de Rediseño UI, Vocabulario y Patrones Reutilizables — Rumbo Perú

> **Propósito:** documentar los cambios realizados en **Inicio**, **Página completa de carrera (`/carreras/[id]`)** y **Catálogo (`/?vista=catalogo`)**, el vocabulario exacto de UI/UX para comunicarse con una IA sin ambigüedades, qué falló al principio y por qué, cómo funcionan los filtros dinámicos y cómo replicar estas mejoras **rápido y en menos iteraciones** en las secciones restantes (`Para familias`, `Test vocacional`, `Resultados` y `Asistente IA`).

---

## 1. Mapa de cambios realizados

| Sección | Archivos principales | Cambios clave |
|---|---|---|
| **Base visual global** | `src/app/layout.tsx`, `src/app/globals.css` | Fondo blanco puro `#FFFFFF` (eliminando `#F6F3EC` / `#F5F1E8` / `#FDFBF7`), fuente única **`Plus Jakarta Sans`**, `.rumbo-editorial-canvas` en `#FFFFFF`. |
| **Shell y navegación** | `src/features/shell/SiteNavbar.tsx`, `SiteFooter.tsx`, `GuidanceCoordinator.tsx` | Navbar oscuro `#0E1117` con indicador activo subrayado y enlaces unificados (`Inicio`, `Catálogo 40`, `Asistente IA`, `Para familias`, `Test vocacional`). Footer limpio de 2 columnas con margen reservado para no chocar con el botón flotante `Asistente IA`. Transiciones de vista reducidas de `220ms/220ms` (`440ms`) a **`90ms` salida / `160ms` entrada**. |
| **Inicio (`/`):** | `src/features/landing/LandingHero.tsx`, `HomeValueShowcase.tsx`, `HomeStudentCoursesPanel.tsx`, `HomeFamilyBudgetPanel.tsx`, `SectorShowcaseRail.tsx`, `SectorShowcaseCard.tsx` | Hero oscuro con altura estable (`0px` de salto entre perfiles). Carrusel por sectores con `drag-to-scroll` (`useMouseDragScroll.ts`). Paneles simétricos por perfil: **Estudiante** (terracota suave `#FFF7F3` / `#D94B1E`, 4 tabs en 1 fila, KPIs 3 cols, 3 chips reales) vs. **Padre, madre o tutor** (esmeralda `#ECFDF5/45` / `#059669`). |
| **Página completa de carrera (`/carreras/[id]`)** | `src/app/carreras/[id]/page.tsx`, `src/features/catalog/CareerPageClient.tsx`, `CareerSpiderChart.tsx`, `CareerResourcesPanel.tsx`, `CareerDiscoverySidebar.tsx` | Reutiliza `SiteNavbar` y `SiteFooter` compartidos. Ancho completo (`px-4 sm:px-6 lg:px-10 xl:px-14`). Nota única de pensión (`Estatal o priv. hasta S/ X*`). Botón **Estimar costo familiar** (`3e1185e`). Nuevo **Mapa visual de la carrera** con radar SVG legible (`viewBox="0 0 420 296"`, `373×263px` en escritorio) + grid **2×3** de barras interactivas (`layout="stacked"` en sidebar, `layout="split"` en modal). |
| **Catálogo (`/?vista=catalogo`)** | `src/features/catalog/CareerExplorerPanel.tsx`, `CatalogFilterBar.tsx`, `CatalogCareerCard.tsx`, `CareerEditorialImage.tsx`, `CatalogQuickTable.tsx`, `CatalogQuickInspector.tsx`, `CatalogCompareGrid.tsx`, `CatalogCompareCharts.tsx`, `CuriosityExplorer.tsx` | Tarjetas horizontales con **retrato nativo `3:4`** (`825×1100` sin recortar cabezas/manos/herramientas; `1:1` en móvil). Métricas en **1 sola línea** (`Estatal o hasta S/ X*` + `S/ 2,400 – 4,500/mes`). Barra de búsqueda moderna, switch `Galería | Tabla`, **dropdown personalizado por área** con puntos de color y conteo dinámico (sin doble flecha nativa), toggle `Con opción estatal` y **chips removibles (`×`) + `Limpiar todo`**. |

*(Regla respetada: nunca se modificaron `data/raw/manantial-carreras.csv`, `data/raw/manantial-perfiles.csv`, `src/lib/scoring-engine.ts` ni `src/lib/security.ts`.)*

---

## 2. Glosario de vocabulario UI/UX (qué hace, cuándo usar, cuándo evitar y alternativas)

Para aprender y pedir cambios con precisión a una IA en 1 solo prompt, cada término indica **qué hace**, **dónde se usa en Rumbo**, **cuándo conviene**, **cuándo perjudica** y **qué alternativa existe**.

### Diagrama rápido de decisiones UI/UX

```mermaid
flowchart LR
  A["¿Cuántas opciones exclusivas hay?"] -->|"2 a 4"| B["Segmented control o tabs en 1 fila"]
  A -->|"5 o más"| C["Custom listbox dropdown con conteos"]
  D["¿Cómo tratar filtro con 0 resultados?"] -->|"Educar qué no existe"| E["Atenuar opción en 0 (dimming)"]
  D -->|"Evitar pantallas vacías"| F["Bloquear opción (disabled)"]
  G["¿Qué formato de animación usar?"] -->|"Hover, color o toggle"| H["CSS transition (150ms)"]
  G -->|"Salidas, gestos o layout"| I["motion (useReducedMotion)"]
```

### A. Navegación y estructura

| Término (ES / EN) | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **[Sticky top navbar](https://daisyui.com/components/navbar/)** *(barra fija superior)* | Mantiene la navegación arriba al scrollear (`SiteNavbar.tsx`, `sticky top-0 z-30`). | Apps con 3–5 secciones principales a las que se vuelve seguido. | En móvil muy bajo si mide `> 72px` o tapa títulos sin `scroll-mt`. | Navbar estática, barra inferior móvil (*bottom tab bar*). |
| **[Active indicator / underline](https://motion-primitives.com/)** *(subrayado activo)* | Señala la ruta actual con una línea `#D94B1E` bajo `Inicio` o `Catálogo`. | Cuando todos los ítems están en 1 sola fila fija. | Si "salta" visualmente entre muchos botones (ej. 9 sectores en `SectorShowcaseRail`). | Cambio directo de color/fondo (`bg-[#0E1117] text-white`). |
| **[Scroll margin (`scroll-mt-24`)](https://tailwindcss.com/docs/scroll-margin)** | Añade aire superior al saltar a un `#ancla` para que la navbar fija no lo cubra. | Siempre que exista una barra `sticky` o `fixed`. | Si el valor es mayor que la altura real y deja un hueco enorme. | `scroll-padding-top` global en `html`. |
| **[Layout shift / CLS](https://web.dev/articles/cls)** *(salto de diseño)* | Ocurre cuando algo cambia de alto/ancho y empuja el resto (`LandingHero.tsx` lo evita con `col-start-1 row-start-1`). | *Evitar siempre* (0px CLS es el estándar). | Destruye lectura y provoca clics errados al cambiar de tab o perfil. | Reserva invisible de altura, `min-h-[...]`, flechas siempre montadas. |
| **[Split-pane quick inspector](https://component.gallery/components/drawer/)** *(vista rápida lateral)* | Al pulsar `Vista rápida` en `Catálogo`, abre `CatalogQuickInspector` fijo a la derecha y pasa la galería a 1 columna. | Comparar datos rápidos sin perder tu posición en una lista larga. | En pantallas `< 1280px` (no cabe lado a lado). | Modal (`Dialog`), acordeón expandible o página completa (`/carreras/[id]`). |
| **[Non-blocking side rail](https://base-ui.com/)** *(panel lateral sin blur)* | Desplaza el contenido con margen (`md:mr-[380px]`) al abrir el `Asistente IA` sin bloquear la vista. | Cuando el usuario necesita leer la carrera mientras pregunta al chatbot. | En móvil (`360px`), donde sí debe ocupar pantalla completa. | Modal centrado, vista dedicada (`/?vista=conversar`). |
| **[Dialog / Modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)** *(ventana emergente)* | Muestra la ficha de carrera sobre `/` o `Catálogo` sin salir de la lista (`CatalogCareerDetail.tsx`). | Inspección rápida o acción puntual que requiere foco sin perder scroll. | Flujos largos multi-página o contenido con SEO propio. | Ruta dedicada (`/carreras/[id]`) o *drawer* lateral. |

### B. Tarjetas (`Cards`) y multimedia

| Término (ES / EN) | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **[Horizontal split card](https://component.gallery/components/card/)** *(tarjeta horizontal)* | Foto a la izquierda y texto a la derecha (`CatalogCareerCard.tsx`, `sm:flex-row`). | Cuando las fotos son **verticales (`3:4`)** o quieres ver más tarjetas por pantalla. | En móvil `< 640px` angosto (aprieta texto si la foto sigue al lado). | Tarjeta vertical (`flex-col`) con foto `1:1` o `4:3` arriba. |
| **[Native aspect ratio](https://tailwindcss.com/docs/aspect-ratio)** *(proporción nativa)* | Respeta `width / height` real del archivo (`escena-*.webp` = `825×1100` → **`3:4`**). | Siempre que haya personas, rostros o manos que no deben cortarse. | Ignorarlo y forzar fotos `3:4` en `16:9` (pierdes 58% del alto). | Reexportar assets en formato apaisado o cambiar la proporción del contenedor. |
| **[`object-cover` + `object-position`](https://tailwindcss.com/docs/object-position)** | Llena el marco sin deformar; `object-[center_30%]` prioriza rostros. | Fotografías editoriales en marcos ligeramente distintos. | Cuando el sujeto está en un extremo y se corta (ej. plato abajo). | `object-contain` con fondo neutro o recorte nativo exacto. |
| **[Kicker / eyebrow](https://daisyui.com/components/badge/)** *(etiqueta superior)* | Línea breve `● TECNOLOGÍA` arriba del título para ubicar la categoría. | Catálogos con varios sectores mezclados donde el color ayuda a escanear. | Usarlo decorativamente sobre *todos* los bloques sin aportar datos. | Integrar la categoría como chip o subtítulo debajo del título. |
| **[Hairline divider](https://daisyui.com/components/divider/)** *(divisor fino 1px)* | Separa secciones con `border-t border-[#E4E4E7]` en vez de crear cajas dentro de cajas. | Layouts editoriales y fichas con bastante texto (`/carreras/[id]`). | Cuando hay muchas líneas seguidas con contraste alto (ruido visual). | Espaciado generoso (`gap-6`/`py-7`) sin borde. |
| **[Tabular numerals (`tabular-nums`)](https://tailwindcss.com/docs/font-variant-numeric)** | Hace que cada dígito ocupe el mismo ancho (`font-data` en `S/` y años). | Tablas, precios, KPIs, contadores y comparadores. | Texto corrido largo con cifras sueltas (casi no hace falta). | Dígitos proporcionales normales. |
| **[`line-clamp-2`](https://tailwindcss.com/docs/line-clamp)** | Recorta descripciones a 2 líneas con `…` para uniformar alturas. | Galerías con tarjetas vecinas que deben alinearse abajo. | Datos críticos o títulos completos (nunca truncar el nombre de la carrera). | Resúmenes cortos redactados desde el origen. |

### C. Filtros, controles y gráficos

| Término (ES / EN) | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **[Faceted filtering](https://component.gallery/)** *(filtrado facetado)* | Combina búsqueda + modalidad + área + estatal a la vez (`CareerExplorerPanel.tsx`). | Catálogos de 20+ ítems con múltiples atributos comparables. | Listas cortas de 5–8 ítems (abruma sin aportar valor). | Solo buscador o 1 fila de tabs. |
| **Dynamic facet counts** *(conteos dinámicos)* | Recalcula cuántos ítems quedan en cada área según los otros filtros (`Industria 3`, `Salud 1`). | Evita clics "a ciegas" y enseña qué combinaciones existen en Perú. | Si los conteos vienen de un servidor lento sin debounce/caché. | Conteo total solo al aplicar filtros. |
| **Zero-result dimming** *(atenuación en 0)* | Mantiene visible una opción sin coincidencias pero grisada (`opacity: 0.35`). | Cuando quieres enseñar *por qué* no hay técnicas en Ingeniería. | Si confunde al usuario y hace clic repetidamente viendo pantalla vacía. | **Bloquear (`disabled={count === 0}`)** u ocultar la opción. |
| **[Active filter chips](https://component.gallery/components/tag/)** *(chips removibles)* | Píldoras con `×` (`Técnica 3 años ×`, `Área: Tecnología ×`) + `Limpiar todo`. | Siempre que haya 2 o más filtros activos a la vez. | Mostrar la barra vacía cuando no hay filtros aplicados. | Solo un botón `Restablecer` si existe 1 único filtro. |
| **[Segmented control](https://component.gallery/components/segmented-control/)** *(selector segmentado)* | Contenedor píldora para 2–3 opciones exclusivas (`Galería | Tabla`, `Todas | Técnica | Univ.`). | Hasta 3–4 opciones cortas en 1 sola fila. | Con 5+ opciones largas (salta de línea o se corta en móvil). | Dropdown `listbox` o tabs con scroll horizontal. |
| **[Custom listbox dropdown](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)** *(menú propio)* | `<button aria-haspopup="listbox">` + lista `role="listbox"` con puntos de color y conteo (`CatalogFilterBar.tsx`). | 5+ opciones donde `<select>` nativo se ve tosco o duplica flechas en WebView2. | Si olvidas soporte teclado (`Escape`, foco) o clic fuera. | [Open UI `base-select`](https://open-ui.org/components/customizableselect/), [Radix UI](https://www.radix-ui.com/primitives) o [shadcn/ui](https://ui.shadcn.com/docs/components). |
| **[Toggle pill](https://component.gallery/components/toggle/)** *(píldora binaria)* | Botón con `aria-pressed` (`✓ Con opción estatal`). | 1–2 filtros rápidos sí/no que merecen destacar visualmente. | Listas de 10 opciones booleanas juntas. | Checkbox nativo agrupado en un panel. |
| **Radar / spider chart** *(gráfico radial)* | Muestra 6 ejes comparados en polígono (`CareerSpiderChart.tsx`). | Resumir el "balance" visual de una carrera frente a otra. | Solo sin números o metido en `< 250px` donde el texto SVG baja de `11px`. | Barras horizontales ordenadas o tabla numérica. |
| **Axis bar breakdown** *(barras por eje)* | Grid 2×3 clicable con nombre, `X/5` y barra proporcional debajo del radar. | Lectura precisa, móvil y accesibilidad con teclado/lector. | Como reemplazo único si lo que buscas es ver la "silueta" global. | Combinar radar + barras (como en Rumbo). |
| **[Drag-to-scroll + damping](https://component.gallery/components/carousel/)** | Arrastrar con mouse + freno elástico en bordes + inercia (`useMouseDragScroll.ts`). | Carruseles horizontales amplios con más tarjetas que la pantalla. | En listas verticales o cuando bloquea clics en enlaces internos (usar umbral `> 5px`). | Flechas `‹ ›` + scroll nativo (`overflow-x-auto`). |
| **[Exit-before-enter (`mode="wait"`)](https://motion.dev/)** | Saca una vista antes de meter la otra (`GuidanceCoordinator.tsx`, `90ms` / `160ms`). | Transiciones cortas (`<= 200ms`) entre pantallas completas. | Si dura `> 250ms` por lado (crea sensación de app lenta). | Crossfade simultáneo (`opacity`) o cambio instantáneo. |
| **[Exponential ease-out](https://easings.net/)** | Curva `cubic-bezier(0.23, 1, 0.32, 1)`: arranca rápido y desacelera suave. | Entradas de paneles, drawers, botones y cambios de tab. | Animaciones continuas (*marquee*, barras de progreso), donde va `linear`. | Springs (`stiffness/damping`) en [Motion](https://motion.dev/). |

---

## 3. Estrategias y métodos clave (con el porqué técnico)

### A. Cómo los filtros modifican los valores disponibles (`areaCounts`)
En [CareerExplorerPanel.tsx](file:///d:/Proyectos/Rumbo/Rumbo-Orientador/src/features/catalog/CareerExplorerPanel.tsx), el listado de áreas **no** cuenta sobre el catálogo fijo de 40 carreras. Primero registra todas las áreas con `0`, luego aplica **los otros filtros activos** (`typeFilter` y `publicOnly`) y recién suma:

```tsx
const areaCounts = useMemo(() => {
  const map = new Map<string, number>();
  for (const item of items) {
    const c = item.career;
    if (!map.has(c.area)) map.set(c.area, 0);
    if (typeFilter === "tecnica" && c.tipo !== "Programa técnico") continue;
    if (typeFilter === "universitaria" && c.tipo !== "Carrera universitaria") continue;
    if (publicOnly && c.pension_mensual_min_soles_ref !== 0) continue;
    map.set(c.area, (map.get(c.area) ?? 0) + 1);
  }
  return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "es"));
}, [items, typeFilter, publicOnly]);
```

En [CatalogFilterBar.tsx](file:///d:/Proyectos/Rumbo/Rumbo-Orientador/src/features/catalog/CatalogFilterBar.tsx):
- Cuando `count === 0`, la opción se **atenúa** (`text-[#A1A1AA]`, punto con `opacity: 0.35`).
- **¿Mantener atenuada o bloquearla?**
  - *Atenuada (actual):* permite aprender la estructura del mercado (ej.: *"en Ingeniería no hay carreras técnicas de 3 años en este catálogo"*).
  - *Bloqueada (opcional):* añadir `disabled={count === 0}` y `disabled:cursor-not-allowed` en el `<button>` de la opción si prefieres cero resultados vacíos.

### B. Chips removibles (`activeFilterChips`)
Cada filtro se deriva en un arreglo unificado `{ id, label, onRemove }`. La barra solo se renderiza si `activeFilterChips.length > 0`, y cada chip llama a su propio `onRemove()` sin tocar los demás. Si se quiere resetear todo, `Limpiar todo` ejecuta `resetFilters()`.

### C. Imágenes: medir antes de definir el `aspect-ratio`
Un error carísimo fue asumir que las fotos eran horizontales (`16:9`). Antes de tocar CSS, medir las dimensiones reales en 2 segundos:
```powershell
node -e "const fs=require('fs'),p='public/images/careers';for(const f of fs.readdirSync(p)){/* leer cabecera VP8/VP8X/VP8L */}"
```
- **Resultado real:** todas eran `825×1100` (`0.75` = **`3:4`** vertical).
- En `16:9` (`1.78`), el navegador recortaba **`58%`** del alto (`1.78 / 0.75 = 2.37×`).
- **Solución:** cambiar la tarjeta a horizontal con imagen `sm:aspect-[3/4]` nativa (0% pérdida vertical de composición, rostros y herramientas completos) y `aspect-[1/1]` en móvil (`360px`).

### D. SVG radar legible: calcular el tamaño *real* de fuente
Un `<text fontSize={12}>` dentro de `viewBox="0 0 460 308"` dibujado en una columna de `220px` se escala por `220 / 460 = 0.48×`, produciendo texto de **`5.7px`**.
- **Solución en `CareerSpiderChart.tsx`:**
  1. `layout="stacked"` dentro de la columna derecha estrecha (`lg:col-span-5`) para que el SVG ocupe **`373px`** reales, y `layout="split"` solo dentro del modal ancho (`860px`).
  2. `viewBox="0 0 420 296"` con `fontSize={12.5..13.5}` → tamaño visual real **`~11.1–12.0px`** nítido.
  3. Desglose interactivo **2×3** de barras debajo del gráfico para no depender únicamente de acertar un vértice pequeño.

### E. Dropdown personalizado vs `<select>` nativo
En Chromium/Edge WebView2, incluso aplicando `appearance: none` (clase Tailwind y estilo inline) y `background-image: none`, la flecha nativa `▼` puede quedar dibujada junto al `ChevronDown` propio. Reemplazarlo por un `<button aria-haspopup="listbox">` + `role="listbox"` con manejo de `Escape` y `mousedown` externo elimina el bug al 100% y mejora drásticamente el diseño.

### F. Límites de arquitectura (`ui-guard.mjs`)
El proyecto audita automáticamente (`npm run ui:guard`):
- Máximo **`620` líneas** por archivo UI (por eso se extrajeron `CatalogFilterBar.tsx`, `HomeStudentCoursesPanel.tsx`, `HomeFamilyBudgetPanel.tsx`, `SectorShowcaseCard.tsx` y `useMouseDragScroll.ts`).
- Cero texto `< 12px`, cero `#64748B`, cero `slate-*`, cero `#0B1B3A/#F8FAFC/#F25C1F`, cero `Sparkles`/`✨`, cero gradientes en texto, cero morado/violeta, cero jerga interna y cero lenguaje vocacional prescriptivo.

---

## 4. Qué falló al principio y por qué (tabla causa → solución)

| Síntoma inicial | Causa raíz real | Solución directa |
|---|---|---|
| Personas cortadas o puro techo en fotos de `Catálogo` | Fotos nativas `3:4` (`825×1100`) metidas en `aspect-[16/9]` | Tarjetas horizontales con retrato `sm:aspect-[3/4]` + `object-[center_30%]` |
| Componentes nuevos seguían saliendo en crema `#F6F3EC` | `.agents/skills/rumbo-ui-guardian/SKILL.md` y `.rumbo-editorial-canvas` en `globals.css` aún tenían la paleta crema antigua | Actualizar `globals.css` y alinear `DESIGN.md` / `rumbo-ui-guardian` al blanco `#FFFFFF` + fuente única `Plus Jakarta Sans` |
| Panel `Estudiante` se veía "más pobre" que `Familia` | El contenedor seguía con gris neutro `#F4F4F5/65` mientras `Familia` ya tenía `#ECFDF5/45` + `#10B981/30` | Espejar la jerarquía: contenedor `#FFF7F3` / `#D94B1E/25`, 4 tabs en 1 fila, KPIs 3 cols, chips reales |
| Mapa visual de carrera ilegible | SVG `viewBox 460` metido en media subcolumna (`220px` reales) junto a una caja estrecha | `layout="stacked"` + `viewBox="0 0 420 296"` + barras interactivas 2×3 |
| Doble flecha `▼ ⌄` en selector de áreas | Render nativo de `<select>` en WebView2 junto al icono `ChevronDown` | Dropdown `role="listbox"` personalizado con puntos de color y conteo |
| `"Ingreso inicial"` se partía en 2 líneas en tarjetas | Formato largo `S/ 2,400 – S/ 4,500/mes` con `S/` repetido | `compactSalary`: `S/ 2,400 – 4,500/mes` con `whitespace-nowrap` |
| `"Abrir página completa"` parecía dar error | El servidor dev `:3001` se había detenido tras cerrar la verificación previa | Confirmar si el servidor sigue encendido antes de asumir error de código |
| Cambio lento entre `Inicio`, `Catálogo` y `Para familias` | `AnimatePresence mode="wait"` con `220ms` salida + `220ms` entrada (`440ms` de pausa) | Reducir a `90ms` salida / `160ms` entrada con `cubic-bezier(0.23, 1, 0.32, 1)` |
| `ui-guard` falló al crecer `CareerExplorerPanel.tsx` (`679` líneas) | Barra de filtros y vista de resultados en el mismo archivo | Extraer `CatalogFilterBar.tsx` |
| `TS2345` en `Map` de `HomeStudentCoursesPanel.tsx` | Inferencia literal `"C01" \| ... \| "C40"` en vez de `string` | Tipar explícitamente `new Map<string, CatalogExplorerItem>(...)` |

---

## 5. Cómo llegar a este resultado **mucho más rápido** (sin iterar de más)

### Paso 1: Checklist de auditoría de 5 minutos antes de pedir cambios
Antes de empezar una nueva sección (`Para familias`, `Test vocacional`, `Resultados`, `Asistente IA`):
1. **Revisar la paleta real del componente:** buscar `#F6F3EC`, `#F5F1E8`, `#FDFBF7`, `#E2DBD0`, `#EFEAE0`, `#CBC2B3` y `"Pública S/ 0"`.
2. **Medir assets reales (`width × height`)** antes de definir cualquier `aspect-*`.
3. **Probar filtros y estados límite:** `0` resultados, `1` resultado, todos los filtros activos, textos largos.
4. **Verificar el tamaño de archivo:** si pasa de `~480` líneas, dividir antes de seguir añadiendo UI.
5. **Confirmar que el `SKILL.md` / `DESIGN.md` coincida con el diseño vigente** (hoy `rumbo-ui-guardian` todavía menciona crema `#F6F3EC` y 3 fuentes; conviene actualizarlo para que futuras sesiones IA no regresen al estilo anterior).

### Paso 2: Plantilla de prompt para pedir rediseños en 1 sola pasada
Copia y adapta este formato para la siguiente sección:

```text
Rediseña [SECCIÓN / RUTA] aplicando impeccable (craft-floor), frontend-design y emil-design-eng:
- Base visual: fondo blanco #FFFFFF, fuente única Plus Jakarta Sans, navbar y footer compartidos, ancho completo (px-4 sm:px-6 lg:px-10 xl:px-14).
- Color semántico: terracota #D94B1E para estudiante/acción principal, esmeralda #059669 para familia/opción estatal, tinta #0E1117 y grises #E4E4E7 / #F4F4F5.
- Copy estandarizado: "Inicio", "Catálogo", "Asistente IA", "Para familias", "Test vocacional", "Estatal o hasta S/ X*" (nunca "Pública S/ 0").
- Filtros (si aplica): filtrado facetado con conteos dinámicos, atenuación en 0, dropdown listbox personalizado (no <select> nativo), chips removibles + "Limpiar todo".
- Multimedia: respetar aspect-ratio nativo de cada imagen (verificar width×height antes).
- Gráficos: evitar texto SVG < 11px reales; apilar en columnas estrechas y acompañar con barras o resumen claro.
- Movimiento: solo transform/opacity, 90–180ms con cubic-bezier(0.23,1,0.32,1) y useReducedMotion.
- Límites: archivos < 620 líneas; no tocar CSVs, scoring-engine.ts ni security.ts.
- Verificación obligatoria: npm run lint, npm run ui:guard, y captura real en 1280px, 768px y 360px con 0 errores de consola y 0 desborde.
```

### Paso 3: Qué skills usar (y cómo convertir esto en una skill propia)
- **`impeccable`** (`.agents/skills/impeccable/SKILL.md`): ideal para pulir pantallas existentes (*craft-floor*, contraste, espaciado, jerarquía y detección de vicios visuales).
- **`frontend-design`** (`.agents/skills/frontend-design/SKILL.md`): ideal para replantear estructura, personalidad y layout de una vista que se siente genérica.
- **`emil-design-eng`** (`.agents/skills/emil-design-eng/SKILL.md`): ideal para decidir *qué* animar, curvas exactas, duraciones `< 300ms` y `prefers-reduced-motion`.
- **Para persistirlo en futuras conversaciones IA:**
  1. Puedes ejecutar `/learn` para fijar estas preferencias (blanco `#FFFFFF`, fuente única, vocabulario unificado, dropdowns personalizados, retratos `3:4`) como regla permanente del proyecto.
  2. O actualizar directamente `.agents/skills/rumbo-ui-guardian/SKILL.md` y `DESIGN.md` reemplazando el viejo `#F6F3EC` / 3 fuentes por la dirección actual blanco `#FFFFFF` + `Plus Jakarta Sans` + terracota/esmeralda, referenciando esta guía (`docs/guia-redisenio-ui-y-patrones.md`).

---

## 6. Vocabulario esencial de desarrolladores Frontend (guía de aprendizaje)

Matriz práctica con **qué hace**, **cuándo suma**, **cuándo perjudica** y **alternativas** para hablar y leer código React / Next.js / Tailwind / TypeScript con soltura:

### A. React y Next.js (App Router)

| Término | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **[Server Component](https://nextjs.org/docs/app/getting-started/server-and-client-components)** | Renderiza en servidor sin enviar su JS al cliente (`src/app/carreras/[id]/page.tsx`). | Leer archivos CSV/JSON, SEO, reducir bundle inicial. | Si necesitas `useState`, `useEffect`, `window` o clics. | Client Component (`"use client"`). |
| **[Client Component (`"use client"`)](https://nextjs.org/docs/app/getting-started/server-and-client-components)** | Habilita interactividad y hooks en el navegador (`CatalogFilterBar.tsx`). | Buscadores, dropdowns, tabs, modales, localStorage. | Ponerlo en toda la página raíz y mandar JS innecesario. | Aislar `"use client"` solo en la isla interactiva. |
| **[`next/dynamic` + `ssr: false`](https://nextjs.org/docs/app/guides/lazy-loading)** | Carga un módulo solo cuando se necesita (`RecoverSessionDialog`, vistas de `GuidanceCoordinator`). | Modales pesados, librerías de PDF o vistas secundarias. | En el Hero o contenido principal visible al instante (retrasa carga). | Import estático normal para lo crítico *above the fold*. |
| **[`generateStaticParams()`](https://nextjs.org/docs/app/api-reference/functions/generate-static-params)** | Pre-genera las 40 rutas `/carreras/C01..C40` al compilar. | Catálogos pequeños/medianos que cambian poco. | Miles de páginas muy volátiles (alarga el `build`). | Render dinámico bajo demanda o ISR. |
| **[`useMemo`](https://react.dev/reference/react/useMemo)** | Memoriza cálculos derivados (`filtered`, `areaCounts`, `activeFilterChips`). | Filtrados, ordenamientos o cruces sobre arrays medianos/grandes. | En operaciones triviales (`a + b`) o sin dependencias reales (complejidad extra). | Cálculo directo en render o memoización en servidor. |
| **[`useRef` + cleanup](https://react.dev/reference/react/useRef)** | Guarda referencia al DOM (`dropdownRef`, `trackRef`) y limpia listeners en `return () => ...`. | Detectar clic fuera, medir scroll, `ResizeObserver`. | Olvidar el cleanup (causa *memory leaks* y clics fantasma). | Librerías con foco/outside-click integrado (Radix UI). |
| **`useRouter()`** | Cambia de ruta desde JS (`/` ↔ `/carreras/C01` en `CareerPageClient.tsx`). | Navegar tras una acción (ej. importar sesión o elegir vista). | Reemplazar enlaces simples sin lógica (peor SEO y sin abrir en pestaña nueva). | `<Link href="...">` de `next/link`. |
| **Hydration / `useEffect` TTL** | Lee `localStorage` solo después de montar el componente en navegador (`useRumboSession`). | Datos locales del usuario sin cuenta (TTL 24 h). | Leer `window`/`localStorage` en el render inicial (*hydration mismatch*). | Cookies HTTP o base de datos en servidor (si hubiera cuentas). |
| **Callback lifting** | El padre pasa funciones (`onInspectCareer`) para abrir el modal sin duplicar estado. | Cuando 2–3 niveles comparten una acción común. | 5+ niveles de paso de props (*prop drilling* difícil de mantener). | React Context (`RumboChatProvider`) o store externo. |
| **Controlled input** | Input atado a `value={query}` y `onChange` (`CatalogFilterBar.tsx`). | Necesitas limpiar/resetear el texto desde chips o botones externos. | Formularios gigantes donde cada tecla re-renderiza decenas de hijos. | `react-hook-form` o input no controlado con `ref`. |

### B. CSS, Tailwind CSS v4 y Layout

| Término | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **Natural vs. rendered ratio** | Compara tamaño real del archivo (`naturalWidth×Height`) vs. caja en pantalla (`getBoundingClientRect()`). | Auditar fotos cortadas o borrosas antes de publicar. | Ignorarlo y asumir que toda imagen encaja en `16:9`. | Scripts de verificación de assets o `object-contain`. |
| **`min-w-0`** | Permite que un hijo en `flex`/`grid` se encoja y respete el ancho disponible (`CatalogCareerCard.tsx`). | Textos largos con `truncate` o tablas dentro de grids. | Casi nunca hace daño; omitirlo causa desborde horizontal en móvil. | `overflow-hidden` (puede cortar sombras/focus rings). |
| **CSS Grid stacking (`col-start-1 row-start-1`)** | Superpone copias invisibles para fijar la altura del bloque más alto (`LandingHero.tsx`). | Cambios de tab/perfil donde quieres `0px` de salto vertical. | Textos dinámicos enormes que dejarían mucho espacio vacío en la versión corta. | `min-h-[...]` fijo o transición suave de altura. |
| **`sticky top-24`** | Fija una columna al scrollear su hermana (`CatalogQuickInspector`, radar de `/carreras/[id]`). | Paneles de contexto junto a lectura larga. | Si el padre tiene `overflow: hidden` o `items-stretch` (deja de funcionar). | `position: fixed` (requiere calcular anchos a mano). |
| **[`appearance: none`](https://tailwindcss.com/docs/appearance)** | Oculta el estilo nativo del navegador en controles de formulario. | Inputs de búsqueda o checkboxes simples. | Confiar solo en esto en `<select>` dentro de WebView2 (persiste flecha nativa). | [Open UI `base-select`](https://open-ui.org/components/customizableselect/) o [coss ui / Origin UI](https://coss.com/ui). |
| **GPU-composited (`transform`, `opacity`)** | Anima en la tarjeta gráfica sin recalcular layout ni pintar píxeles. | Todas las transiciones UI (`150ms`), hover y sliders. | Animar `width`, `height`, `top`, `left` o `margin` (*reflow/jank*). | `clip-path` o `scale` en su lugar. |
| **Responsive *mobile-first*** | Estilos base para `360px`, luego `sm:640`, `md:768`, `lg:1024`, `xl:1280`. | Garantiza que móvil no quede roto ni desbordado. | Diseñar solo `1280px` y parchear móvil al final. | Container queries (`@container`) para componentes reutilizables. |
| **`z-index` / stacking context** | Ordena capas (`z-30` navbar, `z-40` listbox de áreas). | Menús flotantes, modales y barra inferior fija. | Escalar a `z-[9999]` sin control (tapa modales o toasts). | Portals de Radix UI para overlays. |

### C. TypeScript, Accesibilidad (A11y) y Verificación

| Término | Qué hace (ref. en Rumbo) | Cuándo es bueno | Cuándo es malo | Alternativas |
|---|---|---|---|---|
| **Union / Literal Type** | Restringe valores válidos (`"todas" \| "tecnica" \| "universitaria"`, `CareerId`). | Catálogos cerrados y estados de UI finitos. | Abusar con strings libres sin tipar (`string` pierde autocompletado). | `enum` (menos idiomático en TS moderno) o `as const`. |
| **Type guard** | `.filter((it): it is CatalogExplorerItem => Boolean(it))` asegura a TS que no hay `undefined`. | Al buscar por ID en mapas o listas donde algo puede faltar. | Usar cast forzado `as CatalogExplorerItem` (oculta errores en runtime). | Validación en runtime con **Zod**. |
| **[Roles ARIA (`tablist`, `listbox`, `aria-pressed`)](https://www.w3.org/WAI/ARIA/apg/patterns/)** | Describe la función real de un botón o menú a lectores de pantalla. | Todo componente interactivo personalizado (tabs, toggles, dropdowns). | Poner `role` sin implementar la conducta real (ej. `Escape`/estado). | Usar elementos semánticos nativos (`<button>`, `<label>`, `<nav>`). |
| **Horizontal overflow (`scrollWidth <= clientWidth`)** | Comprueba que la página no exceda el ancho visible (`360px`, `768px`, `1280px`). | Auditoría final de *responsive* en navegador real. | Enmascararlo con `overflow-x: hidden` en `body` sin arreglar el hijo culpable. | Arreglar el elemento ancho con `min-w-0`, `flex-wrap` o `max-w-full`. |
| **[`ResizeObserver`](https://motion.dev/docs/react-use-scroll)** | Detecta cambios reales de ancho de un contenedor (`useMouseDragScroll.ts`). | Mostrar/ocultar flechas de carrusel solo cuando hay desborde real. | Escuchar `window.resize` sin considerar que un sidebar (`Asistente IA`) también cambia el ancho útil. | Media queries CSS cuando solo depende del viewport. |
| **Static audit / Lint / Typecheck / Tests** | `eslint .`, `tsc --noEmit`, `scripts/ui-guard.mjs` y `vitest run` (`15/15` suites). | Ejecutar antes de cerrar *cualquier* cambio. | Ignorar warnings o saltarse `ui:guard` (se cuelan regresiones de tamaño/color). | CI/CD en GitHub Actions ejecutando los mismos comandos. |

---

## 7. Antes vs. Después (y por qué se hizo cada cambio)

| Componente | Qué tenía **antes** | Qué tiene **ahora** | **Por qué** se cambió |
|---|---|---|---|
| **Fondo y tipografía** | Crema `#F6F3EC` / `#F5F1E8` / `#FDFBF7` y 3 familias tipográficas distintas | Blanco puro `#FFFFFF`, neutros `#F4F4F5` / `#E4E4E7`, fuente única **`Plus Jakarta Sans`** | El crema se sentía monótono y antiguo; una sola fuente con pesos (`500–800`) y color semántico crea jerarquía más limpia y moderna. |
| **Navbar (`SiteNavbar`)** | Fondo claro, sin enlace explícito `Inicio`, textos distintos según vista (`Conversar`, `Empezar 2 min`) | Oscuro `#0E1117`, enlace `Inicio` con subrayado naranja, **`Catálogo 40`**, **`Asistente IA`**, **`Para familias`**, **`Test vocacional`** | Al usuario nuevo le costaba volver al inicio y los nombres distintos parecían funciones diferentes. |
| **Panel `Estudiante` (`#como-funciona`)** | Contenedor gris plano `#F4F4F5/65`, tab activo negro, 4.º tab (`Becas`) huérfano en 2.ª fila, sin resumen numérico | Contenedor terracota suave `#FFF7F3`, activo `#D94B1E`, **4 tabs en 1 fila** (2×2 en móvil), KPIs de 3 cols, **3 chips reales** de carreras | Igualar el nivel visual y cohesión que ya tenía el panel verde esmeralda de `Padre, madre o tutor`. |
| **Página `/carreras/[id]`** | Header distinto al de `Inicio`, crema `#F6F3EC`, `"Pública S/ 0*"`, ancho compacto `max-w-6xl` | `SiteNavbar` + `SiteFooter` compartidos, blanco `#FFFFFF`, ancho completo, `"Estatal o priv. hasta S/ X*"`, botón `Estimar costo familiar` | Coherencia de navegación, aprovechamiento lateral y eliminación de copias engañosas de pensión `"S/ 0"`. |
| **Radar (`CareerSpiderChart`)** | `viewBox 460` dentro de `md:col-span-7` de una columna estrecha (`~220px` → etiquetas de `~5.7px`) junto a caja apretada | `layout="stacked"` (en sidebar) / `split` (en modal), `viewBox 420×296`, radar de `373px`, caja clara y **barras 2×3** interactivas | Las etiquetas SVG eran ilegibles y la explicación se envolvía en líneas angostas. |
| **Fotos de `Catálogo`** | `aspect-[16/9]` sobre imágenes verticales `825×1100` (`3:4`) | Tarjetas horizontales con retrato nativo **`3:4`** (`sm:w-[168–186px]`) en escritorio y `1:1` centrado en móvil | El `16:9` recortaba ~58% de cada foto, cortando cabezas, manos o platos/equipos. |
| **Métricas de tarjeta (`CatalogCareerCard`)** | `dl` vertical con `"Pública sin pensión · Privada hasta S/ 2,200/mes"` y `"S/ 2,400 – S/ 4,500/mes"` en 2 líneas | Grid de 2 columnas con `Estatal o hasta S/ X*` y `S/ 2,400 – 4,500/mes` en **1 línea** (`whitespace-nowrap`) | Lectura instantánea de costo vs. ingreso al escanear 40 opciones. |
| **Filtros y `<select>`** | `<select>` nativo con doble flecha `▼ ⌄`, checkbox simple, solo botón `Limpiar` pequeño | **Dropdown `role="listbox"`** con puntos de color y conteo dinámico, pill `✓ Con opción estatal`, **chips removibles (`×`) + `Limpiar todo`** | El usuario no veía fácilmente qué filtros estaban activos ni cómo quitar solo uno. |
| **Transición entre vistas** | `AnimatePresence mode="wait"` con `220ms` + `220ms` (`440ms` de pausa) | **`90ms` salida / `160ms` entrada** con `cubic-bezier(0.23, 1, 0.32, 1)` | Se sentía una pausa lenta al cambiar entre `Inicio`, `Catálogo` y `Para familias`. |

---

## 8. De lo inicial al estado actual: qué lo causó y qué lo corrigió

### ¿Qué causó originalmente las fallas?
1. **Reglas de diseño desactualizadas (drift de documentación):** el archivo `.agents/skills/rumbo-ui-guardian/SKILL.md` y `.rumbo-editorial-canvas` seguían imponiendo crema `#F6F3EC` y 3 fuentes; por eso cada nuevo bloque heredaba una estética que el usuario ya había descartado.
2. **Asumir proporciones de assets sin medirlos:** `CareerEditorialImage.tsx` se escribió con `aspect-[16/9]` (el estándar de banners web) sin comprobar que las imágenes curadas venían exportadas en `825×1100` (`3:4`).
3. **Reutilizar un componente pensándolo para un solo ancho:** `CareerSpiderChart.tsx` nació para un modal ancho (`860px`) donde `md:grid-cols-12` cabía bien; al incrustarlo en la columna derecha estrecha de `/carreras/[id]` se encogió hasta volverse ilegible.
4. **Crecimiento orgánico por capas (sin consolidación):** primero se mejoró `Familia` (esmeralda), luego `Estudiante` (quedó en gris neutro); primero se arregló `Inicio`, luego quedaron `Catálogo` y `/carreras/[id]` en el estilo viejo.
5. **Dependencia del `<select>` nativo del sistema operativo:** estilos como `appearance: none` se comportan distinto en WebView2/Chromium en Windows.

### ¿Qué herramienta / skill / librería corrigió cada cosa?

| Problema | Qué lo corrigió realmente | Tipo |
|---|---|---|
| Imágenes cortadas | Leer cabeceras binarias WebP con **Node.js** + cambiar layout a `sm:flex-row` / `sm:aspect-[3/4]` (**CSS / Tailwind v4**) | Diagnóstico por script + CSS |
| Doble flecha en selector de áreas | Construir dropdown `role="listbox"` propio con `useState` + `useRef` + `useEffect` (**React nativo + Lucide `ChevronDown`/`Check`**) | Patrón React + A11y |
| Radar ilegible | Prop `layout="stacked" \| "split"` + ajuste matemático de `viewBox` + barras HTML/CSS (**React + SVG + Tailwind**) | Arquitectura de componente |
| Filtros que actualizan opciones disponibles | `useMemo` recalculando `areaCounts` sobre los filtros activos (**React + TypeScript**) | Lógica cliente pura |
| Transiciones lentas / saltos bruscos | Curva `cubic-bezier(0.23, 1, 0.32, 1)`, `90ms/160ms`, `useReducedMotion` (**librería `motion` v14 + guía del skill `emil-design-eng`**) | Librería + Skill |
| Consistencia visual, jerarquía y copy | Criterios de **skills `impeccable` (*craft-floor*, modo *Operate*) y `frontend-design`** | Skills de diseño |
| Archivos demasiado grandes (`679` líneas) y regresiones | **`scripts/ui-guard.mjs`** + extracción a `CatalogFilterBar.tsx` + `tsc --noEmit` + **Vitest** | Automatización / Tests |
| Iconografía limpia y homogénea | **`lucide-react`** (ya instalada; sin emojis ni librerías extra) | Librería |

*(No fue necesario instalar ninguna librería nueva para lograr ninguno de estos resultados.)*

---

## 9. Cómo nos dimos cuenta de cada falla de UI/UX (método de auditoría)

Para no diseñar "a ciegas", cada hallazgo salió de una comprobación verificable:

1. **Inspección visual real en captura (3 tamaños):**
   - El **chip huérfano `Arquitectura`** en `Estudiante`, la **doble flecha `▼ ⌄`** en `#catalog-area`, el **salto de línea** de `S/ 2,400 – S/ / 4,500/mes` y el **radar apretado** se detectaron mirando capturas reales (`1280×800`, `768×900`, `360×800`) y no solo leyendo código.
2. **Mediciones exactas en DOM (`getBoundingClientRect()`):**
   - Se midió la altura real de los paneles (`828px` vs `828px` en `Estudiante`, `812.5px` vs `812.5px` en `Familia`), la alineación `y` de los 4 tabs (`0px` de desviación), el tamaño renderizado del SVG (`373×263px` vs `222×148px` antes) y `scrollWidth <= clientWidth` para confirmar `0px` de desborde.
3. **Medición técnica de assets binarios:**
   - Un comando Node de 1 línea reveló que las 35 escenas `escena-*.webp` son `825×1100` (`0.75`). Comparar `0.75` contra el contenedor `16:9` (`1.78`) explicó al instante el recorte severo.
4. **Pruebas interactivas reales de flujo:**
   - Probar `Inicio → Modal → Abrir página completa`, `software + Técnica 3 años + Tecnología + Con opción estatal → quitar 1 chip → Limpiar todo`, ordenar en `Tabla`, abrir `Vista rápida`, cambiar `Realidad laboral ↔ Perfil que pide` y abrir el `listbox` de áreas hasta ver la opción en `0` y la actualización de conteos.
5. **Validación estática y de código:**
   - `npm run lint`, `npm run ui:guard` (cazó las `679` líneas de `CareerExplorerPanel.tsx`), `tsc --noEmit` (cazó `Map<string, ...>`) y `vitest run` (`113/113` tests).
   - Leer `git log` / `git status` y el estado de los procesos confirmó tanto el reorganizado a `src/features/` como el servidor `:3001` detenido.

### Cómo evitar generar estos problemas desde el inicio (antes de programar)
1. **Sincronizar primero la fuente única de verdad (`DESIGN.md` y `SKILL.md`)** cada vez que cambie la dirección visual (ej. de crema a blanco).
2. **Definir los tokens y contratos antes del primer componente** (colores por perfil, copy estándar de pensión/botones, tamaños mínimos de fuente).
3. **Medir assets reales y probar un componente en *todos* los anchos donde vivirá** (`360px`, sidebar `col-span-5`, modal `860px`, desktop `1280px`).
4. **Separar lógica y vista desde el arranque** (barra de filtros aparte, tarjeta aparte, hook de gestos aparte) para no chocar con el límite de líneas.
5. **Probar estados borde en el mismo turno** (`0` resultados, 1 filtro vs 4 filtros, textos largos, servidor activo y navegación de vuelta) antes de dar una pantalla por terminada.

---

## 10. Galerías visuales, efectos y playgrounds interactivos (2026)

Sitios modernos donde puedes **ver en vivo, probar e interactuar** con componentes, efectos, transiciones y utilidades (sin depender de docs áridos):

### A. Catálogos de efectos, transiciones y micro-interacciones
| Plataforma | Enlace | Qué tipo de recursos visuales puedes probar ahí |
|---|---|---|
| **React Bits** | [reactbits.dev](https://reactbits.dev/) | Textos animados, fondos, galerías, carruseles y tarjetas interactivas en React + Motion (incluye soporte `prefers-reduced-motion`). |
| **Magic UI** | [magicui.design](https://magicui.design/) | Complemento visual de `shadcn/ui`: bordes animados, *bento grids*, *marquees*, listas y micro-interacciones listas para copiar. |
| **Motion Primitives** | [motion-primitives.com](https://motion-primitives.com/) | Tabs con indicador animado, *toolbars* flotantes, tarjetas expandibles y transiciones suaves con Motion. |
| **Aceternity UI** | [ui.aceternity.com](https://ui.aceternity.com/) | Efectos llamativos / cinematográficos (parallax, cards 3D, *spotlights*) para inspiración en Heroes y landings. *(Úsalo con moderación en Rumbo.)* |
| **Animate UI** | [animate-ui.com](https://animate-ui.com/) | Versiones animadas de componentes clásicos (accordions, dropdowns, tabs, modales) sobre React + Motion. |
| **Uiverse** | [uiverse.io](https://uiverse.io/) | Miles de botones, *toggles*, loaders, inputs y cards hechos en CSS/Tailwind puro por la comunidad; ideal para explorar estados hover/active. |

### B. Bibliotecas de componentes y sistemas de diseño interactivos
| Plataforma | Enlace | Qué tipo de recursos visuales puedes probar ahí |
|---|---|---|
| **daisyUI** | [daisyui.com/components](https://daisyui.com/components/) | Demos visuales instantáneas de navbars, cards, filtros, modales, badges, tablas y drawers en Tailwind CSS puro (sin JS pesado). |
| **coss ui** *(antes Origin UI)* | [coss.com/ui](https://coss.com/ui) | Colección de altísima calidad de buscadores, filtros, `select`/`listbox`, inputs con chips, tabs y compositores construidos con Base UI + Tailwind. |
| **shadcn/ui** | [ui.shadcn.com](https://ui.shadcn.com/docs/components) | Demos interactivas en vivo con código copiable sobre Radix UI + Tailwind CSS. |
| **Base UI** | [base-ui.com](https://base-ui.com/) | Primitivas accesibles sin estilo (2025–2026) con estados modernos para animaciones de entrada/salida (`data-starting-style` / `data-ending-style`). |
| **Radix UI Primitives** | [radix-ui.com/primitives](https://www.radix-ui.com/primitives) | Referencia interactiva de los primitivos que ya usa Rumbo (`Dialog`, `Accordion`). |
| **The Component Gallery** | [component.gallery](https://component.gallery/) | Compara visualmente cómo Shopify Polaris, IBM Carbon, GOV.UK y Material resuelven el mismo componente (`tabs`, `cards`, `toggles`, `carousels`). |

### C. Curvas, utilidades Tailwind y estándares modernos
| Plataforma | Enlace | Qué tipo de recursos visuales puedes probar ahí |
|---|---|---|
| **Motion** | [motion.dev](https://motion.dev/) | Demos e interacción real de `AnimatePresence`, `layoutId`, gestos y springs (librería ya instalada en Rumbo). |
| **Easings.net** · **Animations.dev** | [easings.net](https://easings.net/) · [animations.dev](https://animations.dev/) | Comparador visual de curvas `cubic-bezier` y principios de *feeling* en UI (base de `emil-design-eng`). |
| **Tailwind Play + Docs** | [play.tailwindcss.com](https://play.tailwindcss.com/) · [tailwindcss.com/docs](https://tailwindcss.com/docs/styling-with-utility-classes) | Sandbox en vivo para probar [`scroll-margin`](https://tailwindcss.com/docs/scroll-margin), [`aspect-ratio`](https://tailwindcss.com/docs/aspect-ratio), [`object-position`](https://tailwindcss.com/docs/object-position), [`font-variant-numeric`](https://tailwindcss.com/docs/font-variant-numeric), [`line-clamp`](https://tailwindcss.com/docs/line-clamp), [`appearance`](https://tailwindcss.com/docs/appearance) y [`position`](https://tailwindcss.com/docs/position). |
| **Open UI · Customizable Select** | [open-ui.org](https://open-ui.org/components/customizableselect/) | Nuevo estándar `appearance: base-select` (Chromium 135+) para diseñar `<select>` nativo con iconos e imágenes sin hacks. |
| **W3C WAI-ARIA APG** | [w3.org/WAI/ARIA/apg/patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) | Pruebas interactivas de teclado y accesibilidad para [Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/), [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) y [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). |
| **web.dev · CLS** | [web.dev/articles/cls](https://web.dev/articles/cls) | Guía visual de Google Core Web Vitals sobre estabilidad visual y depuración de saltos de layout. |
| **React & Next.js Docs** | [react.dev](https://react.dev/reference/react/useMemo) · [nextjs.org/docs/app](https://nextjs.org/docs/app) | Ejemplos interactivos ejecutables en navegador de Hooks (`useMemo`, `useRef`), Server/Client Components y `next/dynamic`. |

