import "../styles/loading.css";
import { Leaf } from "lucide-react";

type LoadingProps = {
  texto?: string;
};

export default function Loading({
  texto = "Cargando información..."
}: LoadingProps) {
  return (
    <div className="loading-container">

      <div className="loading-circle">
        <Leaf size={42} />
      </div>

      <h3>{texto}</h3>

    </div>
  );
}