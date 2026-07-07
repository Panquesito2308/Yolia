import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Building2, UserRoundCheck, Mail, Phone } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import "../../styles/admin.css";

type Investigador = {
  id_usuario: number;
  nombre: string;
  email: string;
  telefono: string | null;
  rol: string;
  id_centro: number | null;
  centro: string | null;
};

type Centro = {
  id_centro: number;
  nombre: string;
};

export default function AdminInvestigadores() {
  const token = obtenerToken();

  const [investigadores, setInvestigadores] = useState<Investigador[]>([]);
  const [centros, setCentros] = useState<Centro[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const [resInvestigadores, resCentros] = await Promise.all([
        fetch("http://localhost:3000/api/admin/investigadores", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/api/centros"),
      ]);

      const dataInvestigadores = await resInvestigadores.json();
      const dataCentros = await resCentros.json();

      if (!resInvestigadores.ok) {
        throw new Error(dataInvestigadores.mensaje || "No se pudieron cargar investigadores");
      }

      setInvestigadores(dataInvestigadores);
      setCentros(dataCentros);
    } catch (error: any) {
      Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudieron cargar los datos",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const asignarCentro = async (id_usuario: number, id_centro: string) => {
    try {
      const res = await fetch(
        `http://localhost:3000/api/admin/investigadores/${id_usuario}/centro`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id_centro: id_centro ? Number(id_centro) : null,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo asignar el centro");
      }

      await Swal.fire({
        title: "Centro actualizado",
        text: "El investigador fue vinculado correctamente.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });

      cargarDatos();
    } catch (error: any) {
      Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo actualizar el centro",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Equipo científico</span>
          <h1>Investigadores</h1>
          <p>
            Gestiona los investigadores registrados y vincúlalos con su centro de investigación.
          </p>
        </div>
      </section>

      <section className="admin-dashboard-card">
        {loading ? (
          <p className="admin-muted">Cargando investigadores...</p>
        ) : investigadores.length === 0 ? (
          <div className="admin-empty-state">
            <UserRoundCheck size={28} />
            <h3>No hay investigadores</h3>
            <p>Cuando registres usuarios con rol investigador aparecerán aquí.</p>
          </div>
        ) : (
          <div className="admin-investigadores-grid">
            {investigadores.map((inv) => (
              <article key={inv.id_usuario} className="admin-investigador-card">
                <div className="admin-investigador-avatar">
                  {inv.nombre.charAt(0).toUpperCase()}
                </div>

                <div className="admin-investigador-info">
                  <h3>{inv.nombre}</h3>

                  <p>
                    <Mail size={15} />
                    {inv.email}
                  </p>

                  <p>
                    <Phone size={15} />
                    {inv.telefono || "Sin teléfono"}
                  </p>

                  <span className="admin-investigador-centro">
                    <Building2 size={15} />
                    {inv.centro || "Sin centro asignado"}
                  </span>
                </div>

                <div className="admin-field">
                  <label>Centro de investigación</label>
                  <select
                    value={inv.id_centro || ""}
                    onChange={(e) => asignarCentro(inv.id_usuario, e.target.value)}
                  >
                    <option value="">Sin centro</option>
                    {centros.map((centro) => (
                      <option key={centro.id_centro} value={centro.id_centro}>
                        {centro.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}