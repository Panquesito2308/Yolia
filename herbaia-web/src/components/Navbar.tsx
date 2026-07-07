import { Link, useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { useMemo, useState } from "react";
import {
  ShieldCheck,
  Heart,
  UserCog,
  LogOut,
  SearchCheck,
  Crown,
} from "lucide-react";
import "../styles/navbar.css";
import { cerrarSesion, obtenerUsuarioSesion } from "../utils/auth";
import logoYolia from "../assets/logo-yolia.png";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const usuario = obtenerUsuarioSesion();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const iniciales = useMemo(() => {
    if (!usuario?.nombre) return "U";

    return usuario.nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0].toUpperCase())
      .join("");
  }, [usuario?.nombre]);

  const avatarUrl = useMemo(() => {
    if (usuario?.avatar) {
      return `http://localhost:3000/uploads/avatars/${usuario.avatar}`;
    }

    return null;
  }, [usuario?.avatar]);

  const linkActivo = (path: string) => location.pathname === path;
  const esPremiumActivo = usuario?.es_premium === 1;

  const manejarCerrarSesion = async () => {
    setMenuAbierto(false);

    const result = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Tu sesión actual se cerrará en Yolia.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#4c5f4e",
      cancelButtonColor: "#b85c50",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    cerrarSesion();

    await Swal.fire({
      title: "Sesión cerrada",
      text: "Has salido correctamente.",
      icon: "success",
      confirmButtonColor: "#4c5f4e",
    });

    navigate("/login");
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <button className="navbar-brand" onClick={() => navigate("/")}>
        <img src={logoYolia} alt="Yolia" className="navbar-logo-img" />
      </button>

      <div className="navbar-links">
        <Link to="/" className={`navbar-link ${linkActivo("/") ? "active" : ""}`}>
          Inicio
        </Link>

        <Link
          to="/catalogo"
          className={`navbar-link ${linkActivo("/catalogo") ? "active" : ""}`}
        >
          Catálogo
        </Link>

        <Link
          to="/categorias"
          className={`navbar-link ${linkActivo("/categorias") ? "active" : ""}`}
        >
          Categorías
        </Link>

        <Link
          to="/consejos"
          className={`navbar-link ${linkActivo("/consejos") ? "active" : ""}`}
        >
          Consejos
        </Link>

        <Link
          to="/sobre"
          className={`navbar-link ${linkActivo("/sobre") ? "active" : ""}`}
        >
          Sobre
        </Link>

        {usuario ? (
          <div className="navbar-profile">
            <button
              type="button"
              className={`profile-button ${menuAbierto ? "open" : ""}`}
              onClick={() => setMenuAbierto(!menuAbierto)}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={usuario.nombre} className="profile-avatar" />
              ) : (
                <span className="profile-avatar-fallback">{iniciales}</span>
              )}

              <span className="profile-name">{usuario.nombre}</span>

              {esPremiumActivo && (
                <span className="premium-badge">
                  <Crown size={12} />
                  Premium
                </span>
              )}

              <span className="profile-arrow">{menuAbierto ? "⌃" : "⌄"}</span>
            </button>

            {menuAbierto && (
              <div className="profile-dropdown">
                {usuario.rol === "admin" && (
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setMenuAbierto(false);
                      navigate("/admin");
                    }}
                  >
                    <span className="dropdown-icon">
                      <ShieldCheck size={18} />
                    </span>
                    <span>Panel admin</span>
                  </button>
                )}

                {usuario.rol === "investigador" && (
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setMenuAbierto(false);
                      navigate("/investigador/revisiones");
                    }}
                  >
                    <span className="dropdown-icon">
                      <SearchCheck size={18} />
                    </span>
                    <span>Revisiones</span>
                  </button>
                )}

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setMenuAbierto(false);
                    navigate("/favoritos");
                  }}
                >
                  <span className="dropdown-icon">
                    <Heart size={18} />
                  </span>
                  <span>Mis favoritos</span>
                </button>

                <button
                  className="dropdown-item"
                  onClick={() => {
                    setMenuAbierto(false);
                    navigate("/perfil");
                  }}
                >
                  <span className="dropdown-icon">
                    <UserCog size={18} />
                  </span>
                  <span>Editar perfil</span>
                </button>

                <div className="dropdown-divider" />

                <button className="dropdown-item danger" onClick={manejarCerrarSesion}>
                  <span className="dropdown-icon">
                    <LogOut size={18} />
                  </span>
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link
              to="/login"
              className={`navbar-link ${linkActivo("/login") ? "active" : ""}`}
            >
              Login
            </Link>

            <Link
              to="/register"
              className={`navbar-register ${linkActivo("/register") ? "active" : ""}`}
            >
              Registro
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}