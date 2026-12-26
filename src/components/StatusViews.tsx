import { AlertTriangle, Palette, RefreshCw } from "lucide-react";

export function PaletteSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="swatch-grid" role="status" aria-live="polite" aria-label="Gerando paleta">
      <span className="sr-only">Gerando paleta…</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="swatch skeleton" aria-hidden="true" />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={40} aria-hidden="true" />
      <h2>Não foi possível gerar a paleta</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="state-box" role="status">
      <Palette size={36} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
