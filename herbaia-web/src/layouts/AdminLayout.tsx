import type { ReactNode } from "react";

import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  LogOut,
  Settings2,
  UserCircle2,
} from "lucide-react";

import Swal from "sweetalert2";

import AdminSidebar from "../components/admin/AdminSidebar";

import {
  API_URL,
} from "../config/api";

import "../styles/admin.css";

interface AdminLayoutProps {
  children: ReactNode;
}

interface UsuarioSesion {
  id_usuario?: number;
  nombre?: string;
  email?: string;
  telefono?: string;
  avatar?: string | null;
  rol?: string;
  estado?: string;
}

const obtenerUsuarioGuardado =
  (): UsuarioSesion => {
    try {
      const usuarioGuardado =
        localStorage.getItem(
          "usuario"
        );

      if (!usuarioGuardado) {
        return {};
      }

      return JSON.parse(
        usuarioGuardado
      ) as UsuarioSesion;
    } catch (error) {
      console.error(
        "No se pudo leer el usuario guardado:",
        error
      );

      return {};
    }
  };

const construirAvatarUrl = (
  avatar?: string | null
): string | null => {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }

  const rutaLimpia =
    avatar.replace(/^\/+/, "");

  if (
    rutaLimpia.startsWith(
      "uploads/"
    )
  ) {
    return `${API_URL}/${rutaLimpia}`;
  }

  return (
    `${API_URL}/uploads/avatars/` +
    rutaLimpia
  );
};

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const navigate =
    useNavigate();

  const [
    usuario,
    setUsuario,
  ] =
    useState<UsuarioSesion>(
      obtenerUsuarioGuardado
    );

  const [
    avatarError,
    setAvatarError,
  ] =
    useState(false);

  useEffect(() => {
    const actualizarUsuario =
      (): void => {
        setUsuario(
          obtenerUsuarioGuardado()
        );

        setAvatarError(false);
      };

    window.addEventListener(
      "sesionActualizada",
      actualizarUsuario
    );

    window.addEventListener(
      "storage",
      actualizarUsuario
    );

    return () => {
      window.removeEventListener(
        "sesionActualizada",
        actualizarUsuario
      );

      window.removeEventListener(
        "storage",
        actualizarUsuario
      );
    };
  }, []);

  const iniciales =
    usuario.nombre
      ? usuario.nombre
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((parte) =>
            parte
              .charAt(0)
              .toUpperCase()
          )
          .join("")
      : "A";

  const avatarUrl =
    avatarError
      ? null
      : construirAvatarUrl(
          usuario.avatar
        );

  const irAlPerfil =
    (): void => {
      navigate(
        "/admin/perfil"
      );
    };

  const cerrarSesion =
    async (): Promise<void> => {
      const resultado =
        await Swal.fire({
          title:
            "¿Cerrar sesión?",

          text:
            "Tendrás que volver a iniciar sesión.",

          icon:
            "question",

          showCancelButton:
            true,

          confirmButtonText:
            "Cerrar sesión",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#b85c50",

          cancelButtonColor:
            "#6e8b74",

          reverseButtons:
            true,
        });

      if (
        !resultado.isConfirmed
      ) {
        return;
      }

      localStorage.removeItem(
        "token"
      );

      localStorage.removeItem(
        "usuario"
      );

      window.dispatchEvent(
        new Event(
          "sesionActualizada"
        )
      );

      navigate(
        "/login",
        {
          replace: true,
        }
      );
    };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-title">
            <span>
              Panel administrativo
            </span>
          </div>

          <div className="admin-user-section">
            <div className="admin-user-info">
              <div className="admin-user-avatar">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={
                      usuario.nombre ||
                      "Administrador"
                    }
                    className="admin-user-avatar-image"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setAvatarError(true);
                    }}
                  />
                ) : usuario.nombre ? (
                  <span className="admin-user-avatar-fallback">
                    {iniciales}
                  </span>
                ) : (
                  <UserCircle2
                    size={40}
                    strokeWidth={1.7}
                  />
                )}
              </div>

              <div className="admin-user-details">
                <strong>
                  {usuario.nombre ||
                    "Administrador"}
                </strong>

                <small>
                  {usuario.email ||
                    usuario.telefono ||
                    "Sin correo registrado"}
                </small>

                <span>
                  Administrador de Yolia
                </span>
              </div>
            </div>

            <div className="admin-user-actions">
              <button
                type="button"
                className="admin-profile-btn"
                onClick={
                  irAlPerfil
                }
                aria-label="Editar perfil"
                title="Editar perfil"
              >
                <Settings2
                  size={18}
                />

                <span>
                  Editar perfil
                </span>
              </button>

              <button
                type="button"
                className="admin-logout-btn"
                onClick={() => {
                  void cerrarSesion();
                }}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
              >
                <LogOut
                  size={18}
                />

                <span>
                  Cerrar sesión
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}