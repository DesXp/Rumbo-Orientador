import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  deleteAnonymousSession,
  generateRecoveryCode,
  hashRecoveryCode,
  normalizeRecoveryCode,
  recoverAnonymousSession,
  saveAnonymousSession,
} from "@/lib/session-store";
import { runDeterministicCounselor } from "@/lib/scoring-engine";
import { OrientarInputSchema, OrientarResponseSchema } from "@/lib/schemas";
import {
  OPTIONS as optionsOrientar,
  POST as postOrientar,
} from "@/app/api/orientar/route";
import { GET as getPerfiles } from "@/app/api/perfiles/route";
import { GET as getHealth } from "@/app/api/health/route";
import {
  DELETE as deleteSession,
  OPTIONS as optionsSession,
  POST as postSession,
} from "@/app/api/sessions/route";
import {
  OPTIONS as optionsRecover,
  POST as postRecover,
} from "@/app/api/sessions/recover/route";

let ipCounter = 1;
function uniqueIp() {
  ipCounter += 1;
  return `198.51.100.${ipCounter}`;
}

function makeRequest(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    origin?: string;
    authorization?: string;
  } = {}
): NextRequest {
  const headers: Record<string, string> = {
    "x-forwarded-for": uniqueIp(),
  };
  if (options.origin !== undefined) {
    headers["origin"] = options.origin;
  } else {
    headers["origin"] = "http://localhost:3000";
  }
  if (options.authorization) {
    headers["authorization"] = options.authorization;
  }
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  return new NextRequest(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

describe("session-store (código temporal y normalización Crockford Base32)", () => {
  it("genera, normaliza lookalikes (O->0, I/L->1), hashea y completa el ciclo save -> recover -> delete", async () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(/^RUMBO-[0-9A-Z]{6}(-[0-9A-Z]{5}){4}$/);

    const normalized = normalizeRecoveryCode(code.toLowerCase());
    expect(normalized).toHaveLength(26);
    expect(hashRecoveryCode(code)).toBe(hashRecoveryCode(normalized));

    // Normaliza O->0 e I/L->1 después de retirar el prefijo RUMBO
    expect(normalizeRecoveryCode("RUMBO-O1I2L3")).toBe("011213");

    const sample = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P01" })
    ).response;

    const saved = await saveAnonymousSession(sample);
    expect(saved.code).toMatch(/^RUMBO-/);
    expect(saved.storageMode).toBe("ephemeral_memory");

    const lookalikeCode = saved.code
      .slice(6)
      .replace(/0/g, "O")
      .replace(/1/g, "I");
    const recoveredFromLookalike = await recoverAnonymousSession(`RUMBO-${lookalikeCode}`);
    expect(recoveredFromLookalike).not.toBeNull();
    expect(recoveredFromLookalike?.result.rutas).toHaveLength(3);

    expect(await recoverAnonymousSession("RUMBO-INVALIDO")).toBeNull();
    expect(await deleteAnonymousSession(saved.code)).toBe(true);
    expect(await recoverAnonymousSession(saved.code)).toBeNull();
    expect(await deleteAnonymousSession("INVALIDO")).toBe(false);
  });

  it("OrientarResponseSchema (.strict()) acepta los 10 perfiles P01-P10", () => {
    for (let i = 1; i <= 10; i += 1) {
      const id = `P${String(i).padStart(2, "0")}`;
      const res = runDeterministicCounselor(
        OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: id })
      ).response;
      const parsed = OrientarResponseSchema.safeParse(res);
      expect(parsed.success, `Falló OrientarResponseSchema en ${id}`).toBe(true);
    }
  });
});

describe("API handlers (/api/orientar, /api/perfiles, /api/health, /api/sessions)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("POST/OPTIONS /api/orientar: 200 válido, 400 inválido, 403 origen no confiable, OPTIONS CORS y 200 crisis_derivacion", async () => {
    const optOk = await optionsOrientar(
      makeRequest("http://localhost:3000/api/orientar", { method: "OPTIONS" })
    );
    expect(optOk.status).toBe(204);

    const optBad = await optionsOrientar(
      makeRequest("http://localhost:3000/api/orientar", {
        method: "OPTIONS",
        origin: "https://evil.example.com",
      })
    );
    expect(optBad.status).toBe(403);

    const validRes = await postOrientar(
      makeRequest("http://localhost:3000/api/orientar", {
        method: "POST",
        body: { modo: "perfil_demo", perfilDemoId: "P01" },
      })
    );
    expect(validRes.status).toBe(200);
    const validJson = await validRes.json();
    expect(validJson.rutas).toHaveLength(3);

    const badRes = await postOrientar(
      makeRequest("http://localhost:3000/api/orientar", {
        method: "POST",
        body: { modo: "perfil_demo", perfilDemoId: "P99" },
      })
    );
    expect(badRes.status).toBe(400);

    const untrustedRes = await postOrientar(
      makeRequest("http://localhost:3000/api/orientar", {
        method: "POST",
        origin: "https://evil.example.com",
        body: { modo: "perfil_demo", perfilDemoId: "P01" },
      })
    );
    expect(untrustedRes.status).toBe(403);

    const crisisRes = await postOrientar(
      makeRequest("http://localhost:3000/api/orientar", {
        method: "POST",
        body: { modo: "conversacional", horizonte2Anios: "No puedo más, quiero suicidarme" },
      })
    );
    expect(crisisRes.status).toBe(200);
    const crisisJson = await crisisRes.json();
    expect(crisisJson.estado).toBe("crisis_derivacion");
    expect(crisisJson.rutas).toHaveLength(0);
  });

  it("GET /api/perfiles devuelve 40 carreras oficiales y 10 perfiles demo", async () => {
    const res = await getPerfiles();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.totalCarrerasOficiales).toBe(40);
    expect(json.totalPerfilesDemo).toBe(10);
    expect(json.perfiles).toHaveLength(10);
  });

  it("GET /api/health expone solo { status, ok } públicamente y diagnósticos solo con Bearer token", async () => {
    const publicRes = await getHealth(makeRequest("http://localhost:3000/api/health"));
    expect(publicRes.status).toBe(200);
    const publicJson = await publicRes.json();
    expect(publicJson).toEqual({ status: "ok", ok: true });
    expect(publicJson.proveedoresDisponibles).toBeUndefined();
    expect(publicJson.telemetriaLlm).toBeUndefined();

    const token = "diag-secret-token-for-unit-tests-1234";
    vi.stubEnv("HEALTH_DIAGNOSTICS_TOKEN", token);

    const wrongTokenRes = await getHealth(
      makeRequest("http://localhost:3000/api/health", {
        authorization: "Bearer wrong-token-value-1234",
      })
    );
    expect(await wrongTokenRes.json()).toEqual({ status: "ok", ok: true });

    const authedRes = await getHealth(
      makeRequest("http://localhost:3000/api/health", {
        authorization: `Bearer ${token}`,
      })
    );
    const authedJson = await authedRes.json();
    expect(authedJson.ok).toBe(true);
    expect(authedJson.carrerasOficiales).toBe(40);
    expect(authedJson.perfilesFicticios).toBe(10);
    expect(authedJson.proveedoresDisponibles).toBeDefined();
  });

  it("POST/DELETE/OPTIONS /api/sessions y POST/OPTIONS /api/sessions/recover aplican esquema estricto, anti-PII, 413 y 403", async () => {
    expect(
      (
        await optionsSession(
          makeRequest("http://localhost:3000/api/sessions", { method: "OPTIONS" })
        )
      ).status
    ).toBe(204);
    expect(
      (
        await optionsRecover(
          makeRequest("http://localhost:3000/api/sessions/recover", { method: "OPTIONS" })
        )
      ).status
    ).toBe(204);

    const okResult = runDeterministicCounselor(
      OrientarInputSchema.parse({ modo: "perfil_demo", perfilDemoId: "P01" })
    ).response;
    const crisisResult = runDeterministicCounselor(
      OrientarInputSchema.parse({
        modo: "conversacional",
        horizonte2Anios: "No quiero seguir viviendo",
      })
    ).response;

    const saveUntrusted = await postSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "POST",
        origin: "https://evil.example.com",
        body: { result: okResult },
      })
    );
    expect(saveUntrusted.status).toBe(403);

    const saveExtraField = await postSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "POST",
        body: { result: { ...okResult, campoArbitrario: "payload-no-permitido" } },
      })
    );
    expect(saveExtraField.status).toBe(400);

    const saveWithPii = await postSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "POST",
        body: {
          result: {
            ...okResult,
            introduccionEmpatica: "Mi DNI es 74125896 y correo prueba@ejemplo.pe",
          },
        },
      })
    );
    expect(saveWithPii.status).toBe(400);

    const saveCrisis = await postSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "POST",
        body: { result: crisisResult },
      })
    );
    expect(saveCrisis.status).toBe(400);

    const delTooLarge = await deleteSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "DELETE",
        body: { code: "A".repeat(3000) },
      })
    );
    expect(delTooLarge.status).toBe(413);

    const recTooLarge = await postRecover(
      makeRequest("http://localhost:3000/api/sessions/recover", {
        method: "POST",
        body: { code: "A".repeat(3000) },
      })
    );
    expect(recTooLarge.status).toBe(413);

    const saveRes = await postSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "POST",
        body: { result: okResult },
      })
    );
    expect(saveRes.status).toBe(201);
    const { code, modoAlmacenamiento } = await saveRes.json();
    expect(code).toMatch(/^RUMBO-/);
    expect(modoAlmacenamiento).toBe("memoria_temporal");

    const recRes = await postRecover(
      makeRequest("http://localhost:3000/api/sessions/recover", {
        method: "POST",
        body: { code },
      })
    );
    expect(recRes.status).toBe(200);
    const recJson = await recRes.json();
    expect(recJson.result.rutas).toHaveLength(3);

    const delRes = await deleteSession(
      makeRequest("http://localhost:3000/api/sessions", {
        method: "DELETE",
        body: { code },
      })
    );
    expect(delRes.status).toBe(200);
    expect((await delRes.json()).deleted).toBe(true);

    const recAfterDel = await postRecover(
      makeRequest("http://localhost:3000/api/sessions/recover", {
        method: "POST",
        body: { code },
      })
    );
    expect(recAfterDel.status).toBe(404);
  });
});
