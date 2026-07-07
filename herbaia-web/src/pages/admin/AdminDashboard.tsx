import { useEffect, useState } from "react";
import {
  Leaf,
  CheckCircle2,
  Clock3,
  XCircle,
  FileText,
  Building2,
  UserRoundCheck,
} from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";

type Revision = {
  id_revision: number;
  estado: "aprobada" | "rechazada" | "pendiente";
  observaciones: string | null;
  fecha_revision: string;
  planta: string;
  investigador: string;
  centro: string | null;
};

type DashboardData = {
  totalPlantas: number;
  aprobadas: number;
  pendientes: number;
  rechazadas: number;
  borradores: number;
  centros: number;
  investigadores: number;
  ultimasRevisiones: Revision[];
};

export default function AdminDashboard() {
  const token = obtenerToken();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDashboard = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const json = await res.json();

        if (res.ok) {
          setData(json);
        }
      } catch (error) {
        console.error("Error al cargar dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarDashboard();
  }, [token]);

  if (loading) {
    return (
      <AdminLayout>
        <p>Cargando dashboard...</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Resumen general de gestión, plantas y validaciones científicas.</p>
        </div>
      </section>

      <section className="admin-stats-grid">
        <StatCard icon={<Leaf />} label="Plantas" value={data?.totalPlantas || 0} />
        <StatCard icon={<CheckCircle2 />} label="Aprobadas" value={data?.aprobadas || 0} />
        <StatCard icon={<Clock3 />} label="Pendientes" value={data?.pendientes || 0} />
        <StatCard icon={<XCircle />} label="Rechazadas" value={data?.rechazadas || 0} />
        <StatCard icon={<FileText />} label="Borradores" value={data?.borradores || 0} />
        <StatCard icon={<Building2 />} label="Centros" value={data?.centros || 0} />
        <StatCard icon={<UserRoundCheck />} label="Investigadores" value={data?.investigadores || 0} />
      </section>

      <section className="admin-dashboard-card">
        <div className="admin-dashboard-card-header">
          <h2>Últimas revisiones</h2>
          <p>Actividad reciente de validación científica.</p>
        </div>

        {!data?.ultimasRevisiones?.length ? (
          <p className="admin-muted">Aún no hay revisiones registradas.</p>
        ) : (
          <div className="admin-review-list">
            {data.ultimasRevisiones.map((revision) => (
              <article key={revision.id_revision} className="admin-review-item">
                <div>
                  <h3>{revision.planta}</h3>
                  <p>
                    {revision.investigador} · {revision.centro || "Sin centro"}
                  </p>
                </div>

                <span className={`admin-status ${revision.estado}`}>
                  {revision.estado}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}