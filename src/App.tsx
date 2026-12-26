import { useState } from "react";
import type { FormEvent } from "react";
import { Dices, Palette as PaletteIcon, Save } from "lucide-react";
import { ContrastChecker } from "./components/ContrastChecker";
import { ExportPanel } from "./components/ExportPanel";
import { PaletteView } from "./components/PaletteView";
import { SavedPalettes } from "./components/SavedPalettes";
import { EmptyState, ErrorState, PaletteSkeleton } from "./components/StatusViews";
import { useCopy } from "./hooks/useCopy";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { usePalette } from "./hooks/usePalette";
import type { HarmonyMode, SavedPalette } from "./types/color";
import { HARMONIES, harmonyLabel, isSavedPaletteList, normalizeHex, randomHex } from "./utils/color";

export const SAVED_KEY = "color-studio:saved-palettes";
const DEFAULT_SEED = "6D28D9";

export function App() {
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [hexInput, setHexInput] = useState("#" + DEFAULT_SEED);
  const [inputError, setInputError] = useState("");
  const [mode, setMode] = useState<HarmonyMode>("analogic");
  const [count, setCount] = useState(6);
  const [saved, setSaved] = useLocalStorage<SavedPalette[]>(SAVED_KEY, [], isSavedPaletteList);
  const [paletteName, setPaletteName] = useState("");
  const { copied, copy } = useCopy();
  const { status, palette, seedInfo, error, retry } = usePalette(seed, mode, count);

  const applyHex = (value: string) => {
    const hex = normalizeHex(value);
    if (!hex) {
      setInputError("Informe um HEX válido, como #6D28D9 ou #F0A.");
      return;
    }
    setInputError("");
    setHexInput("#" + hex);
    setSeed(hex);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyHex(hexInput);
  };

  const shuffle = () => {
    const hex = randomHex();
    setSeed(hex);
    setHexInput("#" + hex);
    setInputError("");
  };

  const colors = palette?.colors.map((c) => c.hex) ?? [];

  const savePalette = () => {
    if (!palette || colors.length === 0) return;
    const name = paletteName.trim() || harmonyLabel(mode) + " #" + seed;
    const item: SavedPalette = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      seed,
      mode,
      colors,
      savedAt: Date.now(),
    };
    setSaved((prev) => [item, ...prev].slice(0, 24));
    setPaletteName("");
  };

  const loadPalette = (p: SavedPalette) => {
    setSeed(p.seed);
    setHexInput("#" + p.seed);
    setMode(p.mode);
    setCount(Math.min(10, Math.max(3, p.colors.length)));
    setInputError("");
  };

  return (
    <div className="app">
      <header className="hero">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            <PaletteIcon size={26} />
          </span>
          <div>
            <h1>Color Studio</h1>
            <p>Gerador de paletas e harmonias de cores com contraste WCAG</p>
          </div>
        </div>
        <form className="controls" onSubmit={onSubmit} noValidate>
          <label className="hex-field">
            Cor base
            <span className="hex-inputs">
              <input
                type="color"
                value={"#" + seed}
                onChange={(e) => applyHex(e.target.value)}
                aria-label="Selecionar cor base"
              />
              <input
                type="text"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                aria-label="Código HEX da cor base"
                aria-invalid={inputError ? true : undefined}
                spellCheck={false}
                maxLength={7}
              />
            </span>
          </label>
          <label>
            Harmonia
            <select value={mode} onChange={(e) => setMode(e.target.value as HarmonyMode)}>
              {HARMONIES.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Cores: {count}
            <input
              type="range"
              min={3}
              max={10}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Quantidade de cores"
            />
          </label>
          <div className="control-actions">
            <button type="submit" className="btn btn-primary">
              Gerar paleta
            </button>
            <button type="button" className="btn btn-ghost" onClick={shuffle}>
              <Dices size={16} aria-hidden="true" /> Aleatória
            </button>
          </div>
        </form>
        {inputError && (
          <p className="input-error" role="alert">
            {inputError}
          </p>
        )}
        <p className="harmony-desc muted">
          {HARMONIES.find((h) => h.value === mode)?.description}
          {seedInfo ? " · Cor base: " + seedInfo.name + " (#" + seedInfo.hex + ")" : ""}
        </p>
      </header>

      <main className="layout">
        <div className="main-col">
          <section aria-labelledby="palette-title">
            <div className="section-head">
              <h2 id="palette-title">
                Paleta {harmonyLabel(mode).toLowerCase()}
              </h2>
              {status === "success" && colors.length > 0 && (
                <div className="save-row">
                  <input
                    type="text"
                    value={paletteName}
                    onChange={(e) => setPaletteName(e.target.value)}
                    placeholder="Nome da paleta (opcional)"
                    aria-label="Nome da paleta"
                    maxLength={40}
                  />
                  <button type="button" className="btn btn-primary" onClick={savePalette}>
                    <Save size={16} aria-hidden="true" /> Salvar paleta
                  </button>
                </div>
              )}
            </div>
            {status === "loading" && <PaletteSkeleton count={count} />}
            {status === "error" && <ErrorState message={error} onRetry={retry} />}
            {status === "success" &&
              (colors.length === 0 ? (
                <EmptyState title="Paleta vazia" message="A The Color API não retornou cores para esta combinação." />
              ) : (
                palette && <PaletteView colors={palette.colors} seed={seed} copied={copied} onCopy={copy} />
              ))}
          </section>
          {status === "success" && colors.length > 0 && (
            <div className="two-col">
              <ContrastChecker key={colors.join("-")} colors={colors} />
              <ExportPanel colors={colors} name={harmonyLabel(mode)} copied={copied} onCopy={copy} />
            </div>
          )}
        </div>
        <aside>
          <SavedPalettes
            palettes={saved}
            onLoad={loadPalette}
            onRemove={(id) => setSaved((prev) => prev.filter((p) => p.id !== id))}
          />
        </aside>
      </main>

      <footer className="footer">
        <p>
          Cores geradas pela{" "}
          <a href="https://www.thecolorapi.com/docs" target="_blank" rel="noreferrer">
            The Color API
          </a>{" "}
          (pública, sem chave). Contraste calculado conforme WCAG 2.1.
        </p>
      </footer>
    </div>
  );
}
