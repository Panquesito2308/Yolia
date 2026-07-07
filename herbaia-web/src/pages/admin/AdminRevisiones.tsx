import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  ClipboardCheck,
  Leaf,
  UserRoundCheck,
  Building2,
  CalendarDays,
  MessageSquareText,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  ListFilter,
} from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import "../../styles/admin.css";

type Revision = {
  id_revision: number;
  estado: "pendiente" | "aprobada" | "rechazada";
  observaciones: string | null;
  fecha_revision: string;
  id_planta: number;
  nombre_comun: string;
  id_usuario: number;
  investigador: string;
  id_centro: number | null;
  centro: string | null;
};

type FiltroEstado = "todas" | "pendiente" | "aprobada" | "rechazada";

export default function AdminRevisiones() {
  const token = obtenerToken();

  const [revisiones, setRevisiones] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroEstado>("todas");

  useEffect(() => {
    const cargarRevisiones = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/revisiones", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (res.ok) {
          setRevisiones(data);
        }
      } catch (error) {
        console.error("Error al cargar revisiones:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarRevisiones();
  }, [token]);

  const conteos = useMemo(() => {
    return {
      todas: revisiones.length,
      pendiente: revisiones.filter((r) => r.estado === "pendiente").length,
      aprobada: revisiones.filter((r) => r.estado === "aprobada").length,
      rechazada: revisiones.filter((r) => r.estado === "rechazada").length,
    };
  }, [revisiones]);

  const revisionesFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return revisiones.filter((revision) => {
      const coincideEstado = filtro === "todas" || revision.estado === filtro;

      const coincideBusqueda =
        !texto ||
        revision.nombre_comun.toLowerCase().includes(texto) ||
        revision.investigador.toLowerCase().includes(texto) ||
        (revision.centro || "").toLowerCase().includes(texto);

      return coincideEstado && coincideBusqueda;
    });
  }, [revisiones, filtro, busqueda]);

  const verDetalle = (revision: Revision) => {
    Swal.fire({
      title: revision.nombre_comun,
      html: `
        <div class="yolia-review-modal">
          <p><strong>Estado:</strong> ${revision.estado}</p>
          <p><strong>Investigador:</strong> ${revision.investigador}</p>
          <p><strong>Centro:</strong> ${revision.centro || "Sin centro asignado"}</p>
          <p><strong>Fecha:</strong> ${new Date(
            revision.fecha_revision
          ).toLocaleDateString("es-MX")}</p>

          <div class="yolia-review-observations">
            <strong>Observaciones:</strong>
            <p>${revision.observaciones || "Sin observaciones."}</p>
          </div>
        </div>
      `,
      confirmButtonText: "Cerrar",
      confirmButtonColor: "#4c5f4e",
      background: "#faf8f5",
      customClass: {
        popup: "yolia-modal",
      },
    });
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Validación científica</span>
          <h1>Revisiones</h1>
          <p>
            Consulta el historial de aprobación, rechazo y observaciones hechas
            por los investigadores.
          </p>
        </div>
      </section>

      <section className="admin-revision-summary">
        <SummaryCard icon={<ClipboardCheck />} label="Todas" value={conteos.todas} />
        <SummaryCard icon={<Clock3 />} label="Pendientes" value={conteos.pendiente} />
        <SummaryCard icon={<CheckCircle2 />} label="Aprobadas" value={conteos.aprobada} />
        <SummaryCard icon={<XCircle />} label="Rechazadas" value={conteos.rechazada} />
      </section>

      <section className="admin-revision-tools">
        <div className="admin-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Buscar por planta, investigador o centro..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="admin-filter-tabs">
          <button
            className={filtro === "todas" ? "active" : ""}
            onClick={() => setFiltro("todas")}
          >
            <ListFilter size={16} />
            Todas
          </button>

          <button
            className={filtro === "pendiente" ? "active" : ""}
            onClick={() => setFiltro("pendiente")}
          >
            Pendientes
          </button>

          <button
            className={filtro === "aprobada" ? "active" : ""}
            onClick={() => setFiltro("aprobada")}
          >
            Aprobadas
          </button>

          <button
            className={filtro === "rechazada" ? "active" : ""}
            onClick={() => setFiltro("rechazada")}
          >
            Rechazadas
          </button>
        </div>
      </section>

      <section className="admin-dashboard-card">
        {loading ? (
          <p className="admin-muted">Cargando revisiones...</p>
        ) : revisionesFiltradas.length === 0 ? (
          <div className="admin-empty-state">
            <ClipboardCheck size={28} />
            <h3>No hay revisiones</h3>
            <p>No se encontraron revisiones con los filtros seleccionados.</p>
          </div>
        ) : (
          <div className="admin-revisiones-grid">
            {revisionesFiltradas.map((revision) => (
              <article key={revision.id_revision} className="admin-revision-card">
                <div className="admin-revision-top">
                  <div className="admin-revision-icon">
                    <Leaf size={24} />
                  </div>

                  <span className={`admin-status ${revision.estado}`}>
                    {revision.estado}
                  </span>
                </div>

                <h3>{revision.nombre_comun}</h3>

                <div className="admin-revision-meta">
                  <p>
                    <UserRoundCheck size={16} />
                    {revision.investigador}
                  </p>

                  <p>
                    <Building2 size={16} />
                    {revision.centro || "Sin centro asignado"}
                  </p>

                  <p>
                    <CalendarDays size={16} />
                    {new Date(revision.fecha_revision).toLocaleDateString("es-MX")}
                  </p>
                </div>

                <div className="admin-revision-observacion">
                  <MessageSquareText size={16} />
                  <p>{revision.observaciones || "Sin observaciones."}</p>
                </div>

                <button
                  className="admin-review-detail-btn"
                  onClick={() => verDetalle(revision)}
                >
                  <Eye size={16} />
                  Ver revisión
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <article className="admin-revision-summary-card">
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}