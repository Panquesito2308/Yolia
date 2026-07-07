import { Navigate } from "react-router-dom";
import { obtenerToken } from "../utils/auth";

type ProtectedRouteProps = {
  children: React.ReactNode;
};

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const token = obtenerToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}