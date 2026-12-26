import { Check, Copy, Lock } from "lucide-react";
import type { ColorInfo } from "../types/color";
import { bestTextColor, contrastRatio, formatRatio, wcagLevel } from "../utils/color";

interface Props {
  colors: ColorInfo[];
  seed: string;
  copied: string | null;
  onCopy: (text: string, id: string) => void;
}

export function PaletteView({ colors, seed, copied, onCopy }: Props) {
  return (
    <div className="swatch-grid">
      {colors.map((c, i) => {
        const text = bestTextColor(c.hex);
        const onWhite = contrastRatio(c.hex, "FFFFFF");
        const onBlack = contrastRatio(c.hex, "000000");
        const isSeed = c.hex === seed;
        const id = "swatch-" + i;
        return (
          <article key={c.hex + i} className="swatch" aria-label={"Cor " + (i + 1) + ": " + c.name}>
            <div className="swatch-color" style={{ background: "#" + c.hex, color: text }}>
              {isSeed && (
                <span className="seed-tag">
                  <Lock size={12} aria-hidden="true" /> Base
                </span>
              )}
              <button
                type="button"
                className="copy-hex"
                style={{ color: text, borderColor: text }}
                onClick={() => onCopy("#" + c.hex, id)}
                aria-label={"Copiar #" + c.hex}
              >
                {copied === id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied === id ? "Copiado!" : "#" + c.hex}
              </button>
            </div>
            <div className="swatch-info">
              <h3 title={c.name}>{c.name}</h3>
              <dl>
                <div>
                  <dt>RGB</dt>
                  <dd>
                    {c.rgb.r}, {c.rgb.g}, {c.rgb.b}
                  </dd>
                </div>
                <div>
                  <dt>HSL</dt>
                  <dd>
                    {c.hsl.h}°, {c.hsl.s}%, {c.hsl.l}%
                  </dd>
                </div>
                <div>
                  <dt>Branco</dt>
                  <dd>
                    {formatRatio(onWhite)} <span className={"wcag wcag-" + wcagLevel(onWhite).replace(" ", "-")}>{wcagLevel(onWhite)}</span>
                  </dd>
                </div>
                <div>
                  <dt>Preto</dt>
                  <dd>
                    {formatRatio(onBlack)} <span className={"wcag wcag-" + wcagLevel(onBlack).replace(" ", "-")}>{wcagLevel(onBlack)}</span>
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        );
      })}
    </div>
  );
}
