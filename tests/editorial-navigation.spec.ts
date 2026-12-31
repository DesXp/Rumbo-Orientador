import { test, expect } from "@playwright/test";

test("el catálogo combina filtros y conserva la comparación", async ({ page }) => {
  await page.goto("/?vista=catalogo");
  await expect(page.getByRole("heading", { name: /Explora y compara/ })).toBeVisible();
  await page.getByRole("button", { name: "Técnica", exact: true }).click();
  await page.getByLabel("Área profesional").selectOption("Tecnología");
  await page.getByLabel("Con opción pública").check();
  await expect(page.getByRole("button", { name: "Técnica", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Limpiar", exact: true }).click();
  await page.getByRole("button", { name: "Comparar", exact: true }).first().click();
  await page.getByRole("button", { name: "Ver lado a lado" }).click();
  await expect(page.getByRole("tab", { name: /Comparador/ })).toHaveAttribute("aria-selected", "true");
});

test("la ficha abre el presupuesto familiar con la carrera elegida", async ({ page }) => {
  await page.goto("/?vista=catalogo");
  await page.getByRole("button", { name: "Ver ficha", exact: true }).first().click();
  await page.getByRole("button", { name: "Estimar costo familiar" }).click();
  await expect(page).toHaveURL(/vista=familias&carrera=C01/);
  await expect(page.locator("#family-career-select")).toHaveValue("C01");
  await expect(page.getByText("Estimado mensual durante los estudios")).toBeVisible();
});

test("la guía familiar se adapta a móvil", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/?vista=familias");
  await expect(page.getByRole("heading", { name: "Acompañar su elección, paso a paso" })).toBeVisible();
  await page.getByRole("link", { name: "Presupuesto", exact: true }).click();
  await expect(page.locator("#presupuesto-familiar")).toBeVisible();
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 1);
});
