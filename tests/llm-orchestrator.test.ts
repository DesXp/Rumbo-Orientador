import { afterEach, describe, expect, it, vi } from "vitest";
import { OrientarInputSchema } from "@/lib/schemas";
import { orchestrateGuidance } from "@/lib/llm-orchestrator";

function makeBaseInput(uniqueCitySuffix: string) {
  return OrientarInputSchema.parse({
    modo: "conversacional",
    turno1Triaje: "descubrir",
    sjt1: { best: "R", worst: "C" },
    sjt2: { best: "I", worst: "E" },
    sondaScct: { polo: "C", motivo: "falta_exposicion" },
    interesesLibres: ["Tecnología y software"],
    fortalezasLibres: ["Resolver problemas lógicos"],
    horizonte2Anios: "Construyendo aplicaciones útiles",
    notas: { Matemática: "AD", Inglés: "A" },
    contexto: {
      ciudad: `Lima-${uniqueCitySuffix}`,
      presupuestoMensual: 900,
      preferencia: "comparar opciones técnicas y universitarias",
      preocupacion: "elegir mal y perder tiempo o dinero",
      presionFamiliar: false,
    },
  });
}

function buildValidNarrativeJson(careerIds: string[]) {
  return JSON.stringify({
    introduccionEmpatica:
      "Aquí tienes 3 rutas posibles para explorar con calma, teniendo presente que el sueldo mínimo referencial es S/ 1,130.",
    rutasNarrativa: careerIds.map((carreraId) => ({
      carreraId,
      porQueEncaja:
        "Esta ruta conecta con tus intereses y fortalezas confirmadas para explorar en proyectos reales.",
      pasoWoop:
        "Si esta semana separo 30 minutos el sábado, probaré el micro-reto de esta ruta.",
    })),
    resumenPadres:
      "Estas 3 opciones permiten conversar en casa con información clara sobre duración y costos referenciales.",
  });
}

describe("llm-orchestrator (REM-14)", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalOpenRouterKey = process.env.OPENROUTER_API_KEY;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    if (originalOpenRouterKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = originalOpenRouterKey;
  });

  it("envía fortalezas, intereses y preferencia al LLM, acepta S/ 1,130 y no cachea fallbacks transitorios", async () => {
    process.env.GEMINI_API_KEY = "AIzaSyFakeKeyForOrchestratorTest12345";
    delete process.env.OPENROUTER_API_KEY;

    const input = makeBaseInput("rem14");
    const capturedBodies: string[] = [];

    // 1.ª llamada: fallo HTTP transitorio -> cae a determinista y NO debe cachearse
    vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
      capturedBodies.push(String(init?.body ?? ""));
      return new Response("rate limited", { status: 429 });
    });

    const first = await orchestrateGuidance(input);
    expect(first.proveedorUsado).toBe("determinista");

    const parsedRequest = JSON.parse(capturedBodies[0] ?? "{}");
    const userPayloadText = parsedRequest.contents?.[0]?.parts?.[0]?.text ?? "";
    const userPayload = JSON.parse(userPayloadText);
    expect(userPayload.perfilAnonimo.interesesDeclarados).toContain("Tecnología y software");
    expect(userPayload.perfilAnonimo.fortalezasDeclaradas).toContain("Resolver problemas lógicos");
    expect(userPayload.perfilAnonimo.preferencia).toBe(
      "comparar opciones técnicas y universitarias"
    );
    expect(userPayload.carrerasSeleccionadasOficiales[0]?.pruebaCriterioIa).toBeTruthy();

    // 2.ª llamada con mismo input: ahora Gemini responde válido incluyendo S/ 1,130
    const careerIds = first.rutas.map((r) => r.carreraId);
    vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: buildValidNarrativeJson(careerIds) }],
              },
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      )
    );

    const second = await orchestrateGuidance(input);
    expect(second.proveedorUsado).toBe("gemini");
    expect(second.introduccionEmpatica).toContain("S/ 1,130");
  });
});
