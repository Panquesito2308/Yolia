import { Navigate } from "react-router-dom";
import { obtenerToken } from "../utils/auth";

type PublicRouteProps = {
  children: React.ReactNode;
};

export default function PublicRoute({ children }: PublicRouteProps) {
  const token = obtenerToken();

  if (token) {
    return <Navigate to="/perfil" replace />;
  }

  return <>{children}</>;
}