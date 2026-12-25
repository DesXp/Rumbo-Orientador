import { createHash } from "crypto";
import { readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { SOCIAL_FORCES_2030 } from "@/lib/career-market-meta";

const ROOT = process.cwd();
const sha = (rel: string) =>
  createHash("sha256").update(readFileSync(join(ROOT, rel))).digest("hex");
const rows = (rel: string) =>
  readFileSync(join(ROOT, rel), "utf8").trim().split(/\r?\n/).length - 1;

/**
 * Control interno de veracidad (docs/CALIDAD-Y-VERACIDAD.md).
 * Si estos hashes cambian, alguien tocó los datos oficiales Manantial: revisar
 * antes de actualizar el hash a propósito.
 */
describe("integridad de datos oficiales y capa complementaria", () => {
  it("los CSV oficiales Manantial no han sido modificados", () => {
    expect(sha("data/raw/manantial-carreras.csv")).toBe(
      "52575ddd73b5790d3045b992361bd5f661343998f4090b1d492961ebe34ba3be"
    );
    expect(sha("data/raw/manantial-perfiles.csv")).toBe(
      "72fbc008d2667a35b6245021344e798812b80e479777d64b6097ca7b9b9d2641"
    );
  });

  it("las cifras citadas en la web coinciden con los datos (40 carreras, 10 perfiles)", () => {
    expect(rows("data/raw/manantial-carreras.csv")).toBe(40);
    expect(rows("data/raw/manantial-perfiles.csv")).toBe(10);
  });

  it("la capa complementaria declara su separación y lista fuentes", () => {
    const j = JSON.parse(
      readFileSync(join(ROOT, "data/processed/carreras-enriquecimiento.json"), "utf8")
    );
    expect(j.metadata.notaSeparacion).toMatch(/NO modifica/i);
    expect(j.metadata.fuentes.length).toBeGreaterThan(0);
    expect(Object.keys(j.carreras)).toHaveLength(40);
  });

  it("cada tendencia 2030 mostrada trae fuente y cifra", () => {
    for (const f of SOCIAL_FORCES_2030) {
      expect(f.fuente.trim().length).toBeGreaterThan(5);
      expect(f.cifra.trim().length).toBeGreaterThan(0);
    }
  });
});
