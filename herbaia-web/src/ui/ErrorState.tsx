import { AlertTriangle, RotateCcw } from "lucide-react";
import "../styles/error-state.css";

type ErrorStateProps = {
  titulo?: string;
  descripcion?: string;
  textoBoton?: string;
  onRetry?: () => void;
};

export default function ErrorState({
  titulo = "Ocurrió un problema",
  descripcion = "No pudimos cargar la información. Intenta nuevamente.",
  textoBoton = "Intentar nuevamente",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="error-state">
      <div className="error-state-icon">
        <AlertTriangle size={38} />
      </div>

      <h2>{titulo}</h2>
      <p>{descripcion}</p>

      {onRetry && (
        <button type="button" onClick={onRetry}>
          <RotateCcw size={17} />
          {textoBoton}
        </button>
      )}
    </div>
  );
}