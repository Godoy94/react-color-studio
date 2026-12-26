import { describe, expect, it, vi } from "vitest";
import { RAW_ID, RAW_SCHEME } from "../test/fixtures";
import { ApiError, buildIdUrl, buildSchemeUrl, fetchColor, fetchScheme, normalizeColor } from "./colorApi";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("colorApi", () => {
  it("monta URLs com HEX normalizado", () => {
    expect(buildSchemeUrl("#6d28d9", "triad", 5)).toBe("https://www.thecolorapi.com/scheme?hex=6D28D9&mode=triad&count=5&format=json");
    expect(buildIdUrl("abc")).toBe("https://www.thecolorapi.com/id?hex=AABBCC&format=json");
  });

  it("normaliza uma cor", () => {
    const c = normalizeColor(RAW_ID);
    expect(c.hex).toBe("6D28D9");
    expect(c.name).toBe("Purple Heart");
    expect(c.hsl).toEqual({ h: 262, s: 69, l: 50 });
    expect(normalizeColor({}).name).toBe("#000000");
  });

  it("busca a paleta de harmonia", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(RAW_SCHEME));
    vi.stubGlobal("fetch", fetchMock);
    const p = await fetchScheme("6D28D9", "analogic");
    expect(p.colors).toHaveLength(6);
    expect(p.seed).toBe("6D28D9");
    expect(String(fetchMock.mock.calls[0][0])).toContain("mode=analogic");
  });

  it("retorna paleta vazia quando não há cores", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({})));
    expect((await fetchScheme("6D28D9", "triad")).colors).toEqual([]);
  });

  it("busca a cor base", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(RAW_ID)));
    expect((await fetchColor("6D28D9")).name).toBe("Purple Heart");
  });

  it("lança erro em falha HTTP, de rede e JSON inválido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    await expect(fetchScheme("6D28D9", "triad")).rejects.toThrow("erro 500");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(fetchColor("6D28D9")).rejects.toBeInstanceOf(ApiError);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 200 })));
    await expect(fetchColor("6D28D9")).rejects.toThrow("Resposta inválida");
  });
});
