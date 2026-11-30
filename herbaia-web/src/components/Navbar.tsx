import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Swal from "sweetalert2";

import {
  ChevronDown,
  Crown,
  Download,
  Heart,
  LogOut,
  Menu,
  SearchCheck,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";

import "../styles/navbar.css";

import {
  cerrarSesion,
  obtenerUsuarioSesion,
} from "../utils/auth";

import { API_URL } from "../config/api";

import logoYolia from "../assets/logo-yolia.png";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuario =
    obtenerUsuarioSesion();

  const navbarRef =
    useRef<HTMLElement | null>(null);

  const [
    menuPerfilAbierto,
    setMenuPerfilAbierto,
  ] = useState<boolean>(false);

  const [
    menuMovilAbierto,
    setMenuMovilAbierto,
  ] = useState<boolean>(false);

  const iniciales = useMemo(() => {
    if (!usuario?.nombre) {
      return "U";
    }

    return usuario.nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) =>
        parte.charAt(0).toUpperCase()
      )
      .join("");
  }, [usuario?.nombre]);

  const avatarUrl = useMemo(() => {
    if (!usuario?.avatar) {
      return null;
    }

    if (
      usuario.avatar.startsWith(
        "http://"
      ) ||
      usuario.avatar.startsWith(
        "https://"
      ) ||
      usuario.avatar.startsWith(
        "data:"
      )
    ) {
      return usuario.avatar;
    }

    const rutaLimpia =
      usuario.avatar.replace(
        /^\/+/,
        ""
      );

    if (
      rutaLimpia.startsWith(
        "uploads/"
      )
    ) {
      return `${API_URL}/${rutaLimpia}`;
    }

    return `${API_URL}/uploads/avatars/${rutaLimpia}`;
  }, [usuario?.avatar]);

  /*
   * es_premium está tipado como
   * number | undefined.
   *
   * Number(...) evita compararlo
   * directamente con un boolean.
   */
  const esPremiumActivo =
    Number(
      usuario?.es_premium
    ) === 1;

  const linkActivo = (
    path: string
  ): boolean => {
    if (path === "/") {
      return (
        location.pathname === "/"
      );
    }

    return location.pathname.startsWith(
      path
    );
  };

  const cerrarMenus =
    useCallback((): void => {
      setMenuMovilAbierto(false);
      setMenuPerfilAbierto(false);
    }, []);

  useEffect(() => {
    const cerrarAlHacerClickFuera = (
      event: MouseEvent
    ): void => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(
          event.target as Node
        )
      ) {
        cerrarMenus();
      }
    };

    document.addEventListener(
      "mousedown",
      cerrarAlHacerClickFuera
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        cerrarAlHacerClickFuera
      );
    };
  }, [cerrarMenus]);

  useEffect(() => {
    document.body.style.overflow =
      menuMovilAbierto
        ? "hidden"
        : "";

    return () => {
      document.body.style.overflow =
        "";
    };
  }, [menuMovilAbierto]);

  const irA = (
    ruta: string
  ): void => {
    cerrarMenus();
    navigate(ruta);
  };

  const manejarCerrarSesion =
    async (): Promise<void> => {
      cerrarMenus();

      const resultado =
        await Swal.fire({
          title:
            "¿Cerrar sesión?",

          text:
            "Tu sesión actual se cerrará en Yolia.",

          icon:
            "question",

          showCancelButton:
            true,

          confirmButtonText:
            "Sí, cerrar sesión",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#4c5f4e",

          cancelButtonColor:
            "#b85c50",

          reverseButtons:
            true,
        });

      if (
        !resultado.isConfirmed
      ) {
        return;
      }

      cerrarSesion();

      await Swal.fire({
        title:
          "Sesión cerrada",

        text:
          "Has salido correctamente.",

        icon:
          "success",

        confirmButtonColor:
          "#4c5f4e",
      });

      navigate("/login", {
        replace: true,
      });

      window.location.reload();
    };

  return (
    <nav
      ref={navbarRef}
      className="navbar"
    >
      <div className="navbar-top-row">
        <button
          type="button"
          className="navbar-brand"
          onClick={() => {
            irA("/");
          }}
          aria-label="Ir al inicio"
        >
          <img
            src={logoYolia}
            alt="Yolia"
            className="navbar-logo-img"
          />
        </button>

        <button
          type="button"
          className="navbar-menu-toggle"
          onClick={() => {
            setMenuMovilAbierto(
              (actual) =>
                !actual
            );

            setMenuPerfilAbierto(
              false
            );
          }}
          aria-label={
            menuMovilAbierto
              ? "Cerrar menú de navegación"
              : "Abrir menú de navegación"
          }
          aria-expanded={
            menuMovilAbierto
          }
        >
          {menuMovilAbierto ? (
            <X size={25} />
          ) : (
            <Menu size={25} />
          )}
        </button>
      </div>

      <div
        className={`navbar-links ${
          menuMovilAbierto
            ? "mobile-open"
            : ""
        }`}
      >
        <Link
          to="/"
          onClick={cerrarMenus}
          className={`navbar-link ${
            linkActivo("/")
              ? "active"
              : ""
          }`}
        >
          Inicio
        </Link>

        <Link
          to="/catalogo"
          onClick={cerrarMenus}
          className={`navbar-link ${
            linkActivo(
              "/catalogo"
            )
              ? "active"
              : ""
          }`}
        >
          Catálogo
        </Link>

        <Link
          to="/categorias"
          onClick={cerrarMenus}
          className={`navbar-link ${
            linkActivo(
              "/categorias"
            )
              ? "active"
              : ""
          }`}
        >
          Categorías
        </Link>

        <Link
          to="/consejos"
          onClick={cerrarMenus}
          className={`navbar-link ${
            linkActivo(
              "/consejos"
            )
              ? "active"
              : ""
          }`}
        >
          Consejos
        </Link>


        <Link
          to="/sobre"
          onClick={cerrarMenus}
          className={`navbar-link ${
            linkActivo("/sobre")
              ? "active"
              : ""
          }`}
        >
          Sobre
        </Link>

        <Link
          to="/descargar"
          onClick={cerrarMenus}
          className={`navbar-link navbar-download-link ${
            linkActivo("/descargar") ? "active" : ""
          }`}
        >
          <Download size={16} />
          Descargar app
        </Link>

                <Link
          to="/premium"
          onClick={cerrarMenus}
          className={`navbar-link navbar-premium-link ${
            linkActivo(
              "/premium"
            )
              ? "active"
              : ""
          }`}
        >

          Premium
        </Link>


        {usuario ? (
          <div className="navbar-profile">
            <button
              type="button"
              className={`profile-button ${
                menuPerfilAbierto
                  ? "open"
                  : ""
              }`}
              onClick={() => {
                setMenuPerfilAbierto(
                  (actual) =>
                    !actual
                );

                setMenuMovilAbierto(
                  false
                );
              }}
              aria-expanded={
                menuPerfilAbierto
              }
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={
                    usuario.nombre ||
                    "Usuario"
                  }
                  className="profile-avatar"
                />
              ) : (
                <span className="profile-avatar-fallback">
                  {iniciales}
                </span>
              )}

              <span className="profile-name">
                {usuario.nombre ||
                  "Usuario"}
              </span>

              {esPremiumActivo && (
                <span className="premium-badge">
                  <Crown size={12} />

                  Premium
                </span>
              )}

              <ChevronDown
                size={17}
                className={`profile-chevron ${
                  menuPerfilAbierto
                    ? "open"
                    : ""
                }`}
              />
            </button>

            {menuPerfilAbierto && (
              <div className="profile-dropdown">
                {usuario.rol ===
                  "admin" && (
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      irA("/admin");
                    }}
                  >
                    <span className="dropdown-icon">
                      <ShieldCheck
                        size={18}
                      />
                    </span>

                    Panel admin
                  </button>
                )}

                {usuario.rol ===
                  "investigador" && (
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      irA(
                        "/investigador/revisiones"
                      );
                    }}
                  >
                    <span className="dropdown-icon">
                      <SearchCheck
                        size={18}
                      />
                    </span>

                    Revisiones
                  </button>
                )}

                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    irA("/premium");
                  }}
                >
                  <span className="dropdown-icon">
                    <Crown size={18} />
                  </span>

                  {esPremiumActivo
                    ? "Mi suscripción"
                    : "Obtener Premium"}
                </button>

                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    irA("/favoritos");
                  }}
                >
                  <span className="dropdown-icon">
                    <Heart size={18} />
                  </span>

                  Mis favoritos
                </button>

                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    irA("/perfil");
                  }}
                >
                  <span className="dropdown-icon">
                    <UserCog size={18} />
                  </span>

                  Editar perfil
                </button>

                <div className="dropdown-divider" />

                <button
                  type="button"
                  className="dropdown-item danger"
                  onClick={() => {
                    void manejarCerrarSesion();
                  }}
                >
                  <span className="dropdown-icon">
                    <LogOut size={18} />
                  </span>

                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="navbar-auth-links">
            <Link
              to="/login"
              onClick={cerrarMenus}
              className={`navbar-link ${
                linkActivo(
                  "/login"
                )
                  ? "active"
                  : ""
              }`}
            >
              Iniciar sesión
            </Link>

            <Link
              to="/register"
              onClick={cerrarMenus}
              className={`navbar-register ${
                linkActivo(
                  "/register"
                )
                  ? "active"
                  : ""
              }`}
            >
              Registro
            </Link>
          </div>
        )}
      </div>

      {menuMovilAbierto && (
        <button
          type="button"
          className="navbar-mobile-overlay"
          onClick={
            cerrarMenus
          }
          aria-label="Cerrar menú"
        />
      )}
    </nav>
  );
}
