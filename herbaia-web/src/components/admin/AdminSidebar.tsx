import {
  LayoutDashboard,
  Leaf,
  Users,
  Building2,
  ClipboardCheck,
  Settings
} from "lucide-react";

import { NavLink } from "react-router-dom";

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        <h2>Yolia</h2>
        <span>Panel administrativo</span>
      </div>

      <nav>
        <NavLink to="/admin">
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>

        <NavLink to="/admin/plantas">
          <Leaf size={20} />
          Plantas
        </NavLink>

        <NavLink to="/admin/investigadores">
          <Users size={20} />
          Investigadores
        </NavLink>

        <NavLink to="/admin/centros">
          <Building2 size={20} />
          Centros
        </NavLink>

        <NavLink to="/admin/revisiones">
          <ClipboardCheck size={20} />
          Revisiones
        </NavLink>

        <NavLink to="/admin/configuracion">
          <Settings size={20} />
          Configuración
        </NavLink>
      </nav>
    </aside>
  );
}