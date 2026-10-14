import { SearchX } from "lucide-react";
import "../styles/empty-state.css";

type Props = {
  titulo?: string;
  descripcion?: string;
};

export default function EmptyState({
  titulo = "No encontramos resultados",
  descripcion = "Intenta cambiar los filtros o realizar otra búsqueda."
}: Props) {
  return (
    <div className="empty-container">

      <SearchX size={58} />

      <h2>{titulo}</h2>

      <p>{descripcion}</p>

    </div>
  );
}