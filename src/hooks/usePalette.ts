import { useCallback, useEffect, useState } from "react";
import { fetchColor, fetchScheme } from "../services/colorApi";
import type { ColorInfo, HarmonyMode, Palette } from "../types/color";

export type Status = "loading" | "success" | "error";

interface State {
  key: string;
  status: Status;
  palette: Palette | null;
  seedInfo: ColorInfo | null;
  error: string;
}

export function usePalette(seed: string, mode: HarmonyMode, count = 6) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([seed, mode, count, attempt]);
  const [state, setState] = useState<State>({ key: "", status: "loading", palette: null, seedInfo: null, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    const [hex, m, c] = JSON.parse(key) as [string, HarmonyMode, number, number];
    Promise.all([fetchScheme(hex, m, c, controller.signal), fetchColor(hex, controller.signal).catch(() => null)])
      .then(([palette, seedInfo]) => {
        if (!controller.signal.aborted) setState({ key, status: "success", palette, seedInfo, error: "" });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key,
          status: "error",
          palette: null,
          seedInfo: null,
          error: err instanceof Error ? err.message : "Erro inesperado ao consultar a The Color API.",
        });
      });
    return () => controller.abort();
  }, [key]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  const stale = state.key !== key;
  return {
    status: stale ? ("loading" as Status) : state.status,
    palette: stale ? null : state.palette,
    seedInfo: stale ? null : state.seedInfo,
    error: stale ? "" : state.error,
    retry,
  };
}
