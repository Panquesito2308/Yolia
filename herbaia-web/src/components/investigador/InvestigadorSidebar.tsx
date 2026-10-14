import { NavLink } from "react-router-dom";
import {
  BookOpenCheck,
  Clock3,
  FlaskConical,
  History,
  LayoutDashboard,
  UserRound,
  X,
} from "lucide-react";

import "../../styles/investigador-layout.css";

type OpcionMenu = {
  ruta: string;
  texto: string;
  icono: React.ReactNode;
  end?: boolean;
};

const opcionesMenu: OpcionMenu[] = [
  {
    ruta: "/investigador",
    texto: "Inicio",
    icono: (
      <LayoutDashboard size={19} />
    ),
    end: true,
  },
  {
    ruta: "/investigador/revisiones",
    texto: "Revisiones pendientes",
    icono: (
      <BookOpenCheck size={19} />
    ),
  },
  {
    ruta: "/investigador/historial",
    texto: "Historial",
    icono: <History size={19} />,
  },
  {
    ruta: "/investigador/perfil",
    texto: "Mi perfil",
    icono: <UserRound size={19} />,
  },
];

export default function InvestigadorSidebar() {
  const cerrarMenuMovil = (): void => {
    document
      .querySelector(
        ".invest-layout-sidebar"
      )
      ?.classList.remove("open");
  };

  return (
    <aside className="invest-layout-sidebar">
      <div className="invest-sidebar-brand">
        <div className="invest-sidebar-logo">
          <FlaskConical size={23} />
        </div>

        <div>
          <strong>Yolia</strong>
          <span>
            Panel científico
          </span>
        </div>

        <button
          type="button"
          className="invest-sidebar-close"
          aria-label="Cerrar menú"
          onClick={cerrarMenuMovil}
        >
          <X size={20} />
        </button>
      </div>

      <div className="invest-sidebar-divider" />

      <span className="invest-sidebar-section-title">
        Navegación
      </span>

      <nav className="invest-sidebar-navigation">
        {opcionesMenu.map((opcion) => (
          <NavLink
            key={opcion.ruta}
            to={opcion.ruta}
            end={opcion.end}
            className={({ isActive }) =>
              `invest-sidebar-link ${
                isActive ? "active" : ""
              }`
            }
            onClick={cerrarMenuMovil}
          >
            <span className="invest-sidebar-active-line" />

            <span className="invest-sidebar-icon">
              {opcion.icono}
            </span>

            <span>
              {opcion.texto}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="invest-sidebar-footer">
        <div>
          <Clock3 size={17} />
        </div>

        <span>
          Las nuevas revisiones aparecerán
          automáticamente en tu bandeja.
        </span>
      </div>
    </aside>
  );
}