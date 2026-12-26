import { describe, expect, it } from "vitest";
import {
  bestTextColor,
  contrastRatio,
  exportPalette,
  harmonyLabel,
  hexToRgb,
  isSavedPaletteList,
  normalizeHex,
  randomHex,
  relativeLuminance,
  rgbToHex,
  wcagLevel,
} from "./color";

describe("normalizeHex", () => {
  it("aceita HEX com e sem # e expande formato curto", () => {
    expect(normalizeHex("#6d28d9")).toBe("6D28D9");
    expect(normalizeHex("6D28D9")).toBe("6D28D9");
    expect(normalizeHex("#f0a")).toBe("FF00AA");
  });

  it("rejeita valores inválidos", () => {
    expect(normalizeHex("xyz")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("")).toBeNull();
  });
});

describe("conversões", () => {
  it("converte HEX para RGB e volta", () => {
    expect(hexToRgb("#0047AB")).toEqual({ r: 0, g: 71, b: 171 });
    expect(rgbToHex(0, 71, 171)).toBe("0047AB");
    expect(rgbToHex(300, -5, 10)).toBe("FF000A");
  });

  it("gera cor aleatória determinística com rng", () => {
    expect(randomHex(() => 0)).toBe("000000");
    expect(randomHex(() => 0.999)).toBe("FFFFFF");
  });
});

describe("contraste WCAG", () => {
  it("calcula luminância e contraste preto/branco como 21:1", () => {
    expect(relativeLuminance("FFFFFF")).toBeCloseTo(1, 5);
    expect(relativeLuminance("000000")).toBeCloseTo(0, 5);
    expect(contrastRatio("000000", "FFFFFF")).toBeCloseTo(21, 2);
    expect(contrastRatio("FFFFFF", "FFFFFF")).toBeCloseTo(1, 5);
  });

  it("classifica níveis WCAG para texto normal e grande", () => {
    expect(wcagLevel(21)).toBe("AAA");
    expect(wcagLevel(5)).toBe("AA");
    expect(wcagLevel(3.5)).toBe("AA grande");
    expect(wcagLevel(2)).toBe("Reprovado");
    expect(wcagLevel(3.5, true)).toBe("AA");
    expect(wcagLevel(2, true)).toBe("Reprovado");
  });

  it("escolhe a melhor cor de texto para o fundo", () => {
    expect(bestTextColor("FFFFFF")).toBe("#000000");
    expect(bestTextColor("1E1B2E")).toBe("#FFFFFF");
  });
});

describe("exportação", () => {
  const colors = ["6D28D9", "4F28D9"];

  it("exporta variáveis CSS", () => {
    expect(exportPalette(colors, "css")).toBe(":root {\n  --cor-1: #6D28D9;\n  --cor-2: #4F28D9;\n}");
  });

  it("exporta variáveis SCSS", () => {
    expect(exportPalette(colors, "scss")).toBe("$cor-1: #6D28D9;\n$cor-2: #4F28D9;");
  });

  it("exporta configuração Tailwind com nome normalizado", () => {
    const out = exportPalette(colors, "tailwind", "Análoga");
    expect(out).toContain("'analoga': {");
    expect(out).toContain("'100': '#6D28D9',");
    expect(out).toContain("'200': '#4F28D9',");
  });
});

describe("utilitários diversos", () => {
  it("traduz o nome da harmonia", () => {
    expect(harmonyLabel("triad")).toBe("Tríade");
    expect(harmonyLabel("monochrome")).toBe("Monocromática");
  });

  it("valida lista de paletas salvas", () => {
    expect(isSavedPaletteList([])).toBe(true);
    expect(isSavedPaletteList([{ id: "a", name: "b", colors: [] }])).toBe(true);
    expect(isSavedPaletteList([{ id: 1 }])).toBe(false);
    expect(isSavedPaletteList("x")).toBe(false);
  });
});
