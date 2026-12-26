import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import type { ExportFormat } from "../types/color";
import { exportPalette } from "../utils/color";

const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: "css", label: "CSS" },
  { value: "tailwind", label: "Tailwind" },
  { value: "scss", label: "SCSS" },
];

interface Props {
  colors: string[];
  name: string;
  copied: string | null;
  onCopy: (text: string, id: string) => void;
}

export function ExportPanel({ colors, name, copied, onCopy }: Props) {
  const [format, setFormat] = useState<ExportFormat>("css");
  const code = exportPalette(colors, format, name);

  const download = () => {
    const ext = format === "tailwind" ? "js" : format;
    const blob = new Blob([code], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "paleta." + ext;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card" aria-labelledby="export-title">
      <div className="section-head">
        <h2 id="export-title">Exportar paleta</h2>
        <div className="segmented" role="group" aria-label="Formato de exportação">
          {FORMATS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={format === f.value ? "active" : ""}
              aria-pressed={format === f.value}
              onClick={() => setFormat(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <pre className="code" aria-label={"Código " + format.toUpperCase()}>
        <code>{code}</code>
      </pre>
      <div className="row-actions">
        <button type="button" className="btn btn-primary" onClick={() => onCopy(code, "export")}>
          {copied === "export" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied === "export" ? "Copiado!" : "Copiar código"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={download}>
          <Download size={16} aria-hidden="true" /> Baixar arquivo
        </button>
      </div>
    </section>
  );
}
