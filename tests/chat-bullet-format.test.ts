import { describe, expect, it } from "vitest";
import { parseCompactCareerBullet } from "@/lib/chat-bullet-format";

const CAREERS = [
  { id: "C01", nombre: "Ingeniería de Sistemas" },
  { id: "C02", nombre: "Ingeniería de Software" },
  { id: "C26", nombre: "Diseño Gráfico" },
];

const lookup = new Map(CAREERS.map((c) => [c.nombre.toLowerCase(), c]));
const escaped = CAREERS.map((c) => c.nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const careerRegex = new RegExp(`(${escaped.join("|")})`, "gi");

describe("parseCompactCareerBullet", () => {
  it("conserva la explicación después de dos puntos (:) sin borrar texto", () => {
    const res = parseCompactCareerBullet(
      "Ingeniería de Software: Tu afinidad con resolver problemas técnicos encaja aquí.",
      careerRegex,
      lookup
    );
    expect(res).toEqual({
      career: CAREERS[1],
      explanation: "Tu afinidad con resolver problemas técnicos encaja aquí.",
    });
  });

  it("conserva etiquetas y detalle completo tras dos puntos y guion (—)", () => {
    const res = parseCompactCareerBullet(
      "Ingeniería de Sistemas: independencia Alta — Muy viable como freelance o consultor remoto.",
      careerRegex,
      lookup
    );
    expect(res).toEqual({
      career: CAREERS[0],
      explanation: "independencia Alta — Muy viable como freelance o consultor remoto.",
    });
  });

  it("quita metadatos repetidos entre paréntesis con años/S/ y conserva la explicación tras guion", () => {
    const res = parseCompactCareerBullet(
      "**Diseño Gráfico** (3 años · S/ 0–900/mes) — Crea identidad visual y campañas.",
      careerRegex,
      lookup
    );
    expect(res).toEqual({
      career: CAREERS[2],
      explanation: "Crea identidad visual y campañas.",
    });
  });

  it("retorna null si la línea empieza con texto previo o menciona dos carreras distintas", () => {
    expect(
      parseCompactCareerBullet(
        "Si te gusta Diseño Gráfico, revisa tu portafolio.",
        careerRegex,
        lookup
      )
    ).toBeNull();

    expect(
      parseCompactCareerBullet(
        "Ingeniería de Sistemas frente a Ingeniería de Software: ambas son opciones válidas.",
        careerRegex,
        lookup
      )
    ).toBeNull();
  });
});
