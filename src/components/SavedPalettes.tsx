import { Bookmark, Trash2 } from "lucide-react";
import type { SavedPalette } from "../types/color";
import { harmonyLabel } from "../utils/color";
import { EmptyState } from "./StatusViews";

interface Props {
  palettes: SavedPalette[];
  onLoad: (p: SavedPalette) => void;
  onRemove: (id: string) => void;
}

export function SavedPalettes({ palettes, onLoad, onRemove }: Props) {
  return (
    <section className="card" aria-labelledby="saved-title">
      <div className="section-head">
        <h2 id="saved-title">
          <Bookmark size={18} aria-hidden="true" /> Paletas salvas
        </h2>
        <span className="muted small">{palettes.length} salva(s)</span>
      </div>
      {palettes.length === 0 ? (
        <EmptyState title="Nenhuma paleta salva" message="Gere uma paleta e clique em “Salvar paleta” para guardá-la aqui." />
      ) : (
        <ul className="saved-list">
          {palettes.map((p) => (
            <li key={p.id} className="saved-item">
              <button type="button" className="saved-load" onClick={() => onLoad(p)} aria-label={"Carregar paleta " + p.name}>
                <span className="saved-strip" aria-hidden="true">
                  {p.colors.map((c, i) => (
                    <span key={c + i} style={{ background: "#" + c }} />
                  ))}
                </span>
                <span className="saved-meta">
                  <strong>{p.name}</strong>
                  <small>
                    {harmonyLabel(p.mode)} · #{p.seed}
                  </small>
                </span>
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => onRemove(p.id)}
                aria-label={"Remover paleta " + p.name}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
