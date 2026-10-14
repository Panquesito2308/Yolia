import type { ReactNode } from "react";

import {
  Navigate,
} from "react-router-dom";

import {
  obtenerUsuarioSesion,
} from "../utils/auth";

type UsuarioRouteProps = {
  children: ReactNode;
};

export default function UsuarioRoute({
  children,
}: UsuarioRouteProps) {
  const usuario =
    obtenerUsuarioSesion();

  /*
   * La página Premium también puede
   * ser visible para visitantes.
   */
  if (!usuario) {
    return children;
  }

  if (usuario.rol === "admin") {
    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }

  if (
    usuario.rol ===
    "investigador"
  ) {
    return (
      <Navigate
        to="/investigador"
        replace
      />
    );
  }

  return children;
}