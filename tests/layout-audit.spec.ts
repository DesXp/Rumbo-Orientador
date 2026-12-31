import { test, expect, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
] as const;

async function assertNoHorizontalOverflow(page: Page, contextLabel: string) {
  const metrics = await page.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    let culprit = "";
    if (sw > cw + 1) {
      const els = Array.from(document.querySelectorAll("*"));
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.right > cw + 2 && rect.width > 0 && rect.height > 0) {
          culprit = `<${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 60)}" right=${Math.round(rect.right)} text="${(el.textContent || "").trim().slice(0, 40)}">`;
          break;
        }
      }
    }
    return { scrollWidth: sw, clientWidth: cw, culprit };
  });
  expect(
    metrics.scrollWidth,
    `Desborde horizontal en ${contextLabel}: scrollWidth=${metrics.scrollWidth} > clientWidth=${metrics.clientWidth} | culpable: ${metrics.culprit}`
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function assertNoCardOverlap(
  page: Page,
  selector: string,
  contextLabel: string
) {
  const boxes = await page.evaluate((sel) => {
    const els = Array.from(document.querySelectorAll(sel)).slice(0, 12);
    const out: { index: number; x: number; y: number; width: number; height: number }[] = [];
    els.forEach((el, index) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        out.push({
          index,
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        });
      }
    });
    return out;
  }, selector);

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      expect(
        overlapX > 2 && overlapY > 2,
        `Solapamiento detectado en ${contextLabel} entre tarjeta #${a.index} y #${b.index} (overlapX=${Math.round(overlapX)}px, overlapY=${Math.round(overlapY)}px)`
      ).toBe(false);
    }
  }
}

async function assertNavbarAndFooterVisible(page: Page, contextLabel: string) {
  const header = page.locator("header").first();
  const footer = page.locator("footer").first();
  await expect(header, `Header faltante en ${contextLabel}`).toBeVisible();
  await expect(footer, `Footer faltante en ${contextLabel}`).toBeVisible();
}

test.describe("Auditoría Global de Layout, Solapamiento y Consistencia UI", () => {
  test("Chat de Rumbo: consulta libre, ideas de inicio y aviso de privacidad comprensible", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      type SpeechResult = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
      type FakeRecognition = {
        onresult: ((event: SpeechResult) => void) | null;
        onerror: ((event: { error: string }) => void) | null;
        onend: (() => void) | null;
      };
      const target = window as unknown as {
        SpeechRecognition?: new () => FakeRecognition & { start: () => void; stop: () => void };
        webkitSpeechRecognition?: new () => FakeRecognition & { start: () => void; stop: () => void };
        __rumboFakeRecognition?: FakeRecognition;
      };
      class FakeSpeechRecognition implements FakeRecognition {
        onresult: FakeRecognition["onresult"] = null;
        onerror: FakeRecognition["onerror"] = null;
        onend: FakeRecognition["onend"] = null;
        start() { target.__rumboFakeRecognition = this; }
        stop() { this.onend?.(); }
      }
      target.SpeechRecognition = FakeSpeechRecognition;
      target.webkitSpeechRecognition = FakeSpeechRecognition;
    });
    const response = await page.goto("/");
    expect(response?.headers()["permissions-policy"]).toContain("microphone=(self)");
    await page.getByRole("button", { name: "Abrir Agente IA Rumbo" }).click();
    await expect(page.getByRole("complementary", { name: "Agente Orientador IA Rumbo" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Ideas para iniciar una consulta" })).toBeVisible();
    await expect(page.getByRole("button", { name: /No sé qué estudiar/i })).toBeVisible();
    await expect(page.getByRole("button", { name: "Dictar por voz" })).toBeVisible();
    await expect(page.getByLabel("Pregúntale a Rumbo")).toBeEnabled();

    await page.getByRole("button", { name: "Dictar por voz" }).click();
    await expect(page.getByText("Escuchando tu consulta...")).toBeVisible();
    await page.evaluate(() => {
      const target = window as unknown as {
        __rumboFakeRecognition?: {
          onresult?: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onend?: () => void;
        };
      };
      target.__rumboFakeRecognition?.onresult?.({
        results: [[{ transcript: "Quiero explorar carreras de tecnología" }]],
      });
      target.__rumboFakeRecognition?.onend?.();
    });
    await expect(page.getByLabel("Pregúntale a Rumbo")).toHaveValue(
      "Quiero explorar carreras de tecnología"
    );
    await page.getByRole("button", { name: "Dictar por voz" }).click();
    await page.evaluate(() => {
      const target = window as unknown as {
        __rumboFakeRecognition?: { onerror?: (event: { error: string }) => void };
      };
      target.__rumboFakeRecognition?.onerror?.({ error: "not-allowed" });
    });
    await expect(page.getByText(/Permite el micrófono para este sitio/i)).toBeVisible();

    await page.getByRole("button", { name: "Privacidad y uso del chat" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText(/No escribas tu nombre, DNI, colegio/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /TUNI\.PE/i })).toBeVisible();
    await page.getByRole("button", { name: "Entendido" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("Navegación del landing: orden coherente, vistas segmentadas y FAQ accesibles en escritorio y móvil", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await expect(page.locator("#preguntas-frecuentes details")).toHaveCount(4);
    await expect(page.locator("body")).not.toContainText("docs/evidencia-investigacion.md");

    // Verificar orden visual correcto: Hero (#inicio) -> Cómo funciona -> FAQ
    const sectionOrder = await page.evaluate(() => {
      const ids = ["inicio", "como-funciona", "preguntas-frecuentes"];
      return ids.map((id) => {
        const el = document.getElementById(id);
        return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1;
      });
    });
    expect(sectionOrder[0]).toBeGreaterThanOrEqual(0);
    expect(sectionOrder[1]).toBeGreaterThan(sectionOrder[0]);
    expect(sectionOrder[2]).toBeGreaterThan(sectionOrder[1]);

    // Verificar navbar editorial limpia: Catálogo -> Conversar -> Para familias + menú Sesión único
    const header = page.locator("header").first();
    await expect(header.getByRole("button", { name: /^Orientador$/i })).toHaveCount(0);
    await expect(header.getByRole("button", { name: /^Cómo funciona$/i })).toHaveCount(0);
    const catalogBtn = header.getByRole("button", { name: /Catálogo\s*40/i });
    const chatBtn = header.getByRole("button", { name: /^Conversar$/i });
    const familyBtn = header.getByRole("button", { name: /^Para familias$/i });
    const catalogBox = await catalogBtn.boundingBox();
    const chatBox = await chatBtn.boundingBox();
    const familyBox = await familyBtn.boundingBox();
    expect(catalogBox).not.toBeNull();
    expect(chatBox).not.toBeNull();
    expect(familyBox).not.toBeNull();
    expect(chatBox!.x).toBeGreaterThan(catalogBox!.x);
    expect(familyBox!.x).toBeGreaterThan(chatBox!.x);

    // Estado activo inicial en marca (Inicio) y menú Sesión accesible
    await expect(
      header.getByRole("button", { name: /Rumbo Perú — Ir al inicio/i })
    ).toHaveAttribute("aria-current", "page");
    await header.getByRole("button", { name: /Sesión y privacidad/i }).click();
    await expect(page.getByRole("menuitem", { name: /Recuperar con código/i })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /Salir y borrar de esta PC/i })).toBeVisible();
    await page.keyboard.press("Escape");

    // Ir a Para familias (hub conectado) y verificar simulador con 40 carreras reales
    await familyBtn.click();
    await expect(page.locator("#para-familias")).toBeVisible();
    await expect(familyBtn).toHaveAttribute("aria-current", "page");
    await expect(page.locator("#family-career-select")).toBeVisible();

    // Ir a Catálogo
    await catalogBtn.click();
    await expect(page.locator("#explorador-carreras")).toBeVisible();
    await expect(catalogBtn).toHaveAttribute("aria-current", "page");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: /Abrir menú de navegación/i }).click();
    await expect(page.getByRole("button", { name: /Salir y borrar de esta PC/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Recuperar con código/i })).toBeVisible();
    await page.getByRole("button", { name: /^Preguntas frecuentes$/i }).click();
    await expect(page).toHaveURL(/#preguntas-frecuentes$/);
  });

  test("1. Landing y Catálogo (40 carreras + Comparador): 0 desborde y 0 solapamiento en 360px, 768px y 1280px", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await assertNavbarAndFooterVisible(page, `Landing ${vp.name}`);
      await assertNoHorizontalOverflow(page, `Landing ${vp.name}`);

      // Ir al Catálogo
      const catalogBtn = page
        .getByRole("button", { name: /Catálogo/i })
        .first();
      if (await catalogBtn.isVisible()) {
        await catalogBtn.click();
      } else {
        await page.getByRole("button", { name: /Abrir menú de navegación/i }).click();
        await page.getByRole("button", { name: /Catálogo/i }).first().click();
      }

      await expect(page.locator("#explorador-carreras")).toBeVisible();
      await assertNavbarAndFooterVisible(page, `Catálogo ${vp.name}`);
      await assertNoHorizontalOverflow(page, `Catálogo ${vp.name}`);
      await assertNoCardOverlap(
        page,
        "#explorador-carreras article",
        `Catálogo cards ${vp.name}`
      );
    }

    expect(consoleErrors).toEqual([]);
  });

  test("2. Orientador (Pasos 1-5 exprés, barra superior clicable) y Resultados (4 pestañas): 0 solapamiento y 0 desborde", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: /Empezar gratis \(2 min\)/i }).click();

    // Paso 1
    await expect(page.getByText(/Paso 1 de 5/i)).toBeVisible();
    await assertNavbarAndFooterVisible(page, "Orientador Paso 1");
    await assertNoHorizontalOverflow(page, "Orientador Paso 1");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 2 (Escena 1)
    await expect(page.getByText(/Paso 2 de 5/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 2");
    // Probar retroceso clicando la barra superior (Volver al paso 1)
    await page.getByRole("button", { name: /Volver al paso 1/i }).click();
    await expect(page.getByText(/Paso 1 de 5/i)).toBeVisible();
    await page.getByRole("button", { name: /Continuar/i }).click();

    await page.getByRole("button", { name: /\+ Me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Pasaría este rol/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 3 (Escena 2)
    await expect(page.getByText(/Paso 3 de 5/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 3");
    await page.getByRole("button", { name: /\+ Me da más energía/i }).first().click();
    await page.getByRole("button", { name: /− Pasaría este rol/i }).first().click();
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 4 (Intereses y fortalezas)
    await expect(page.getByText(/Paso 4 de 5/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 4");
    await page.getByRole("button", { name: /Continuar/i }).click();

    // Paso 5 (Realidad en Perú)
    await expect(page.getByText(/Paso 5 de 5/i)).toBeVisible();
    await assertNoHorizontalOverflow(page, "Orientador Paso 5");
    await page.locator("#horizonte-input").fill("Crear aplicaciones educativas en Perú");
    await page.getByRole("button", { name: /Ver mis 3 opciones/i }).click();

    // Resultados: auditar las 4 pestañas en 1280px, 768px y 360px
    await expect(
      page.getByRole("heading", { name: /Tus 3 caminos para explorar/i })
    ).toBeVisible({ timeout: 20000 });

    for (const vp of [
      { name: "desktop-1280", width: 1280, height: 800 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "mobile-360", width: 360, height: 800 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // Pestaña 1: Tus 3 caminos
      await page.getByRole("tab", { name: /Tus 3 caminos/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Caminos ${vp.name}`);
      await assertNoCardOverlap(
        page,
        'section[aria-label="Panel de resultados vocacionales"] article',
        `Resultados RouteCards ${vp.name}`
      );

      // Pestaña 2: Comparar
      await page.getByRole("tab", { name: /Comparar/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Comparar ${vp.name}`);

      // Pestaña 3: Modo Familia
      await page.getByRole("tab", { name: /Modo Familia/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Modo Familia ${vp.name}`);

      // Pestaña 4: Mi plan 7 días
      await page.getByRole("tab", { name: /Mi plan 7 días/i }).click();
      await assertNoHorizontalOverflow(page, `Resultados Plan 7 días ${vp.name}`);
    }

    // Regresión: en "Mi plan 7 días", "Portales oficiales para validar hoy" no se duplica entre acordeones
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("button", { name: /Misión: entrevista de 15 min/i }).click();
    await page.getByRole("button", { name: /Recursos en tu ciudad/i }).click();
    await expect(page.getByText(/Portales oficiales para validar hoy/i)).toHaveCount(1);

    // Regresión: "Probar una tarde (3 min)" abre el acordeón IA y muestra el simulador de inmediato
    await page.getByRole("tab", { name: /Tus 3 caminos/i }).click();
    await page.getByRole("button", { name: /Probar una tarde \(3 min\)/i }).first().click();
    const simDialog = page.getByRole("dialog");
    await expect(simDialog).toBeVisible();
    await expect(
      simDialog.getByRole("button", { name: /Jugar: prueba una tarde \(3 min\)/i })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(simDialog).toBeHidden();

    // Verificar que pulsar "Para familias" en el navbar desde Resultados abre la pestaña Modo Familia
    await page.locator("header").getByRole("button", { name: /^Para familias$/i }).click();
    await expect(page.getByRole("tab", { name: /Modo Familia/i })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    expect(consoleErrors).toEqual([]);
  });

  test("3. Página /demo (10 perfiles oficiales + 3 sintéticos): 0 desborde y 0 solapamiento", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    for (const vp of [
      { name: "desktop-1280", width: 1280, height: 800 },
      { name: "mobile-360", width: 360, height: 800 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/demo");
      await assertNoHorizontalOverflow(page, `/demo ${vp.name}`);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole("button", { name: /^Ejemplo 1\b/i }).click();
    await expect(
      page.getByRole("heading", { name: /Tus 3 caminos para explorar/i })
    ).toBeVisible({ timeout: 20000 });
    await assertNoHorizontalOverflow(page, "/demo P01 results");
    await assertNoCardOverlap(
      page,
      'section[aria-label="Panel de resultados vocacionales"] article',
      "/demo P01 RouteCards"
    );

    expect(consoleErrors).toEqual([]);
  });

  test("4. Página dedicada /carreras/C01 y vista Para familias: 0 desborde y recursos visibles en 360px, 768px y 1280px", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(e.message));

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/carreras/C01");
      await expect(
        page.getByRole("heading", { level: 1, name: /Ingeniería de Sistemas/i })
      ).toBeVisible();
      await expect(page.locator("svg[role='img']")).toBeVisible();
      await assertNoHorizontalOverflow(page, `/carreras/C01 ${vp.name}`);

      await page.goto("/?vista=familias");
      await expect(page.locator("#para-familias")).toBeVisible();
      await assertNoHorizontalOverflow(page, `/?vista=familias ${vp.name}`);
    }

    expect(consoleErrors).toEqual([]);
  });
});
