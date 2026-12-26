import type { ExportFormat, HarmonyMode, SavedPalette } from "../types/color";

export const HARMONIES: { value: HarmonyMode; label: string; description: string }[] = [
  { value: "analogic", label: "Análoga", description: "Cores vizinhas no círculo cromático" },
  { value: "complement", label: "Complementar", description: "Cor base e sua oposta" },
  { value: "triad", label: "Tríade", description: "Três cores equidistantes" },
  { value: "monochrome", label: "Monocromática", description: "Variações de tom da mesma cor" },
  { value: "quad", label: "Tétrade", description: "Quatro cores em quadrado" },
  { value: "analogic-complement", label: "Análoga complementar", description: "Análogas mais a complementar" },
];

export function harmonyLabel(mode: HarmonyMode): string {
  return HARMONIES.find((h) => h.value === mode)?.label ?? mode;
}

export function normalizeHex(input: string): string | null {
  let hex = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return hex.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHex(hex) ?? "000000";
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const to = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return (to(r) + to(g) + to(b)).toUpperCase();
}

function channelLuminance(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [light, dark] = la >= lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

export type WcagLevel = "AAA" | "AA" | "AA grande" | "Reprovado";

export function wcagLevel(ratio: number, largeText = false): WcagLevel {
  if (largeText) {
    if (ratio >= 4.5) return "AAA";
    if (ratio >= 3) return "AA";
    return "Reprovado";
  }
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA grande";
  return "Reprovado";
}

export function bestTextColor(background: string): "#000000" | "#FFFFFF" {
  return contrastRatio(background, "000000") >= contrastRatio(background, "FFFFFF") ? "#000000" : "#FFFFFF";
}

export function formatRatio(ratio: number): string {
  return new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(ratio) + ":1";
}

export function randomHex(rng: () => number = Math.random): string {
  return rgbToHex(Math.floor(rng() * 256), Math.floor(rng() * 256), Math.floor(rng() * 256));
}

function varName(index: number): string {
  return "--cor-" + (index + 1);
}

export function exportPalette(colors: string[], format: ExportFormat, name = "paleta"): string {
  const list = colors.map((c) => "#" + (normalizeHex(c) ?? "000000"));
  if (format === "css") {
    return [":root {", ...list.map((c, i) => "  " + varName(i) + ": " + c + ";"), "}"].join("\n");
  }
  if (format === "scss") {
    return list.map((c, i) => "$cor-" + (i + 1) + ": " + c + ";").join("\n");
  }
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "paleta";
  return [
    "// tailwind.config.js",
    "export default {",
    "  theme: {",
    "    extend: {",
    "      colors: {",
    "        '" + slug + "': {",
    ...list.map((c, i) => "          '" + (i + 1) * 100 + "': '" + c + "',"),
    "        },",
    "      },",
    "    },",
    "  },",
    "};",
  ].join("\n");
}

export function isSavedPaletteList(v: unknown): v is SavedPalette[] {
  return (
    Array.isArray(v) &&
    v.every(
      (p) =>
        p &&
        typeof p === "object" &&
        typeof (p as SavedPalette).id === "string" &&
        typeof (p as SavedPalette).name === "string" &&
        Array.isArray((p as SavedPalette).colors),
    )
  );
}
