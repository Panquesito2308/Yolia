import { Navigate } from "react-router-dom";
import { obtenerToken, obtenerUsuarioSesion } from "../utils/auth";

type InvestigadorRouteProps = {
  children: React.ReactNode;
};

export default function InvestigadorRoute({ children }: InvestigadorRouteProps) {
  const token = obtenerToken();
  const usuario = obtenerUsuarioSesion();

  if (!token || !usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.rol !== "investigador" && usuario.rol !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}