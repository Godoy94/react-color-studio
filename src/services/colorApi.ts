import type { ColorInfo, HarmonyMode, Palette } from "../types/color";
import { normalizeHex } from "../utils/color";

export const COLOR_API = "https://www.thecolorapi.com";

export class ApiError extends Error {}

interface RawColor {
  hex?: { value?: string; clean?: string };
  rgb?: { r?: number; g?: number; b?: number };
  hsl?: { h?: number; s?: number; l?: number };
  name?: { value?: string };
  cmyk?: { value?: string };
  contrast?: { value?: string };
}

export function normalizeColor(raw: RawColor): ColorInfo {
  const hex = normalizeHex(raw.hex?.clean ?? raw.hex?.value ?? "") ?? "000000";
  return {
    hex,
    name: raw.name?.value?.trim() || "#" + hex,
    rgb: { r: raw.rgb?.r ?? 0, g: raw.rgb?.g ?? 0, b: raw.rgb?.b ?? 0 },
    hsl: { h: raw.hsl?.h ?? 0, s: raw.hsl?.s ?? 0, l: raw.hsl?.l ?? 0 },
    cmyk: raw.cmyk?.value ?? "",
    contrast: raw.contrast?.value ?? "#000000",
  };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com a The Color API. Verifique sua internet.");
  }
  if (!res.ok) throw new ApiError("A The Color API respondeu com erro " + res.status + ".");
  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError("Resposta inválida da The Color API.");
  }
}

export function buildSchemeUrl(hex: string, mode: HarmonyMode, count = 6): string {
  const clean = normalizeHex(hex) ?? "000000";
  return COLOR_API + "/scheme?hex=" + clean + "&mode=" + mode + "&count=" + count + "&format=json";
}

export function buildIdUrl(hex: string): string {
  return COLOR_API + "/id?hex=" + (normalizeHex(hex) ?? "000000") + "&format=json";
}

export async function fetchScheme(hex: string, mode: HarmonyMode, count = 6, signal?: AbortSignal): Promise<Palette> {
  const data = await getJson<{ colors?: RawColor[] }>(buildSchemeUrl(hex, mode, count), signal);
  const colors = Array.isArray(data.colors) ? data.colors.map(normalizeColor) : [];
  return { seed: normalizeHex(hex) ?? "000000", mode, colors };
}

export async function fetchColor(hex: string, signal?: AbortSignal): Promise<ColorInfo> {
  return normalizeColor(await getJson<RawColor>(buildIdUrl(hex), signal));
}
