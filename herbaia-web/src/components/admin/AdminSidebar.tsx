
import {
  LayoutDashboard,
  Leaf,
  Users,
  UserRound,
  Building2,
  ClipboardCheck,
  CreditCard,
  Settings,
  RefreshCw,
} from "lucide-react";

import { NavLink } from "react-router-dom";

import logoYolia from "../../assets/YOLIA-W.png";

type OpcionMenu = {
  ruta: string;
  texto: string;
  icono: typeof LayoutDashboard;
  exacta?: boolean;
};

const opcionesMenu: OpcionMenu[] = [
  {
    ruta: "/admin",
    texto: "Dashboard",
    icono: LayoutDashboard,
    exacta: true,
  },
  {
    ruta: "/admin/plantas",
    texto: "Plantas",
    icono: Leaf,
  },
  {
    ruta: "/admin/sincronizacion",
    texto: "Sincronización",
    icono: RefreshCw,
  },
  {
    ruta: "/admin/revisiones",
    texto: "Revisiones",
    icono: ClipboardCheck,
  },
  {
    ruta: "/admin/usuarios",
    texto: "Usuarios",
    icono: UserRound,
  },
  {
    ruta: "/admin/investigadores",
    texto: "Investigadores",
    icono: Users,
  },
  {
    ruta: "/admin/centros",
    texto: "Centros",
    icono: Building2,
  },
  {
    ruta: "/admin/suscripciones",
    texto: "Suscripciones",
    icono: CreditCard,
  },
  {
    ruta: "/admin/configuracion",
    texto: "Configuración",
    icono: Settings,
  },
];

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      {/* LOGOTIPO */}
      <div className="admin-sidebar-brand">
        <img
          src={logoYolia}
          alt="Yolia"
          className="admin-sidebar-brand-logo"
        />
      </div>

      <div className="admin-sidebar-divider" />

      <span className="admin-sidebar-section-title">
        Menú principal
      </span>

      {/* NAVEGACIÓN */}
      <nav className="admin-sidebar-nav">
        {opcionesMenu.map((opcion) => {
          const Icono = opcion.icono;

          return (
            <NavLink
              key={opcion.ruta}
              to={opcion.ruta}
              end={opcion.exacta}
              className={({ isActive }) =>
                `admin-sidebar-link ${
                  isActive ? "active" : ""
                }`
              }
            >
              <span className="admin-sidebar-active-line" />

              <span className="admin-sidebar-link-icon">
                <Icono
                  size={19}
                  strokeWidth={1.9}
                />
              </span>

              <span>{opcion.texto}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* PIE DEL MENÚ */}
      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-footer-icon">
          <Leaf size={17} />
        </div>

        <div>
          <strong>Yolia</strong>

          <span>
            Plantas medicinales verificadas
          </span>
        </div>
      </div>
    </aside>
  );
}
