import { useState } from "react";
import {
  Settings,
  ShieldAlert,
  Crown,
  Save,
  Leaf,
  Bell,
} from "lucide-react";
import Swal from "sweetalert2";
import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

export default function AdminConfiguracion() {
  const [config, setConfig] = useState({
    nombre_plataforma: "Yolia",
    estado_sistema: "activo",
    premium_activo: true,
    notificaciones_revision: true,
    advertencia_medica:
      "La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.",
  });

  const cambiarValor = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;

      setConfig({
        ...config,
        [name]: checked,
      });

      return;
    }

    setConfig({
      ...config,
      [name]: value,
    });
  };

  const guardarConfiguracion = async () => {
    await Swal.fire({
      title: "Configuración guardada",
      text: "Por ahora se guardó visualmente. Después la conectamos a la base de datos.",
      icon: "success",
      confirmButtonColor: "#4c5f4e",
    });
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Sistema</span>
          <h1>Configuración</h1>
          <p>
            Ajusta la identidad, estado general y mensajes principales de Yolia.
          </p>
        </div>

        <button className="admin-primary-btn" onClick={guardarConfiguracion}>
          <Save size={18} />
          Guardar cambios
        </button>
      </section>

      <form className="admin-form">
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            <Leaf size={22} />
            Identidad de la plataforma
          </h2>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Nombre de la plataforma</label>
              <input
                type="text"
                name="nombre_plataforma"
                value={config.nombre_plataforma}
                onChange={cambiarValor}
              />
            </div>

            <div className="admin-field">
              <label>Estado del sistema</label>
              <select
                name="estado_sistema"
                value={config.estado_sistema}
                onChange={cambiarValor}
              >
                <option value="activo">Activo</option>
                <option value="mantenimiento">Mantenimiento</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            <Crown size={22} />
            Funciones premium
          </h2>

          <div className="admin-setting-row">
            <div>
              <h3>Modo premium</h3>
              <p>
                Permite marcar usuarios como premium y habilitar funciones
                avanzadas más adelante.
              </p>
            </div>

            <label className="admin-switch">
              <input
                type="checkbox"
                name="premium_activo"
                checked={config.premium_activo}
                onChange={cambiarValor}
              />
              <span />
            </label>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            <Bell size={22} />
            Notificaciones
          </h2>

          <div className="admin-setting-row">
            <div>
              <h3>Notificar revisiones pendientes</h3>
              <p>
                Recordatorio visual para investigadores cuando existan plantas
                pendientes de validación.
              </p>
            </div>

            <label className="admin-switch">
              <input
                type="checkbox"
                name="notificaciones_revision"
                checked={config.notificaciones_revision}
                onChange={cambiarValor}
              />
              <span />
            </label>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            <ShieldAlert size={22} />
            Advertencia médica
          </h2>

          <div className="admin-field">
            <label>Mensaje legal para usuarios</label>
            <textarea
              name="advertencia_medica"
              value={config.advertencia_medica}
              onChange={cambiarValor}
              rows={5}
            />
          </div>
        </section>
      </form>
    </AdminLayout>
  );
}