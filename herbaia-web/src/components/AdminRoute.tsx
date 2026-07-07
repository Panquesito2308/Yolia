import { Navigate } from "react-router-dom";
import { obtenerToken, obtenerUsuarioSesion } from "../utils/auth";

type AdminRouteProps = {
  children: React.ReactNode;
};

export default function AdminRoute({ children }: AdminRouteProps) {
  const token = obtenerToken();
  const usuario = obtenerUsuarioSesion();

  if (!token || !usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.rol !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}