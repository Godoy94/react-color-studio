import { useState } from "react";
import { contrastRatio, formatRatio, normalizeHex, wcagLevel } from "../utils/color";

export function ContrastChecker({ colors }: { colors: string[] }) {
  const [fg, setFg] = useState(colors[0] ?? "1F2937");
  const [bg, setBg] = useState("FFFFFF");
  const ratio = contrastRatio(fg, bg);
  const normal = wcagLevel(ratio);
  const large = wcagLevel(ratio, true);

  const options = Array.from(new Set([...colors, "FFFFFF", "000000"]));

  return (
    <section className="card" aria-labelledby="contrast-title">
      <div className="section-head">
        <h2 id="contrast-title">Verificador de contraste WCAG</h2>
      </div>
      <div className="contrast-controls">
        <label>
          Cor do texto
          <div className="color-field">
            <input type="color" value={"#" + fg} onChange={(e) => setFg(normalizeHex(e.target.value) ?? fg)} aria-label="Selecionar cor do texto" />
            <select value={options.includes(fg) ? fg : ""} onChange={(e) => e.target.value && setFg(e.target.value)} aria-label="Cor do texto da paleta">
              {!options.includes(fg) && <option value="">#{fg}</option>}
              {options.map((c) => (
                <option key={c} value={c}>
                  #{c}
                </option>
              ))}
            </select>
          </div>
        </label>
        <label>
          Cor de fundo
          <div className="color-field">
            <input type="color" value={"#" + bg} onChange={(e) => setBg(normalizeHex(e.target.value) ?? bg)} aria-label="Selecionar cor de fundo" />
            <select value={options.includes(bg) ? bg : ""} onChange={(e) => e.target.value && setBg(e.target.value)} aria-label="Cor de fundo da paleta">
              {!options.includes(bg) && <option value="">#{bg}</option>}
              {options.map((c) => (
                <option key={c} value={c}>
                  #{c}
                </option>
              ))}
            </select>
          </div>
        </label>
      </div>
      <div className="contrast-preview" style={{ color: "#" + fg, background: "#" + bg }} aria-live="polite">
        <strong>Texto de exemplo</strong>
        <span>A rápida raposa marrom salta sobre o cão preguiçoso.</span>
      </div>
      <dl className="contrast-results">
        <div>
          <dt>Contraste</dt>
          <dd className="ratio">{formatRatio(ratio)}</dd>
        </div>
        <div>
          <dt>Texto normal</dt>
          <dd>
            <span className={"wcag wcag-" + normal.replace(" ", "-")}>{normal}</span>
          </dd>
        </div>
        <div>
          <dt>Texto grande</dt>
          <dd>
            <span className={"wcag wcag-" + large.replace(" ", "-")}>{large}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
