export type HarmonyMode = "analogic" | "complement" | "triad" | "monochrome" | "quad" | "analogic-complement";

export interface ColorInfo {
  hex: string;
  name: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  cmyk: string;
  contrast: string;
}

export interface Palette {
  seed: string;
  mode: HarmonyMode;
  colors: ColorInfo[];
}

export interface SavedPalette {
  id: string;
  name: string;
  seed: string;
  mode: HarmonyMode;
  colors: string[];
  savedAt: number;
}

export type ExportFormat = "css" | "tailwind" | "scss";
