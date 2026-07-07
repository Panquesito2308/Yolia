export type UsuarioSesion = {
  id_usuario: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  avatar?: string | null;
  rol?: "usuario" | "admin" | "investigador";
  es_premium?: number;
  fecha_inicio_premium?: string | null;
  fecha_fin_premium?: string | null;
};

export function obtenerUsuarioSesion(): UsuarioSesion | null {
  const usuarioGuardado = localStorage.getItem("usuario");

  if (!usuarioGuardado) return null;

  try {
    return JSON.parse(usuarioGuardado);
  } catch (error) {
    console.error("Error al leer usuario de sesión:", error);
    return null;
  }
}

export function obtenerToken(): string | null {
  return localStorage.getItem("token");
}

export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}