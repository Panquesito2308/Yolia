import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { Leaf, Pencil, Send, Trash2, Plus } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";
import { obtenerToken } from "../../utils/auth";

type PlantaAdmin = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string | null;
  imagen_principal: string | null;
  estado_revision: "borrador" | "pendiente_revision" | "aprobada" | "rechazada";
  fecha_aprobacion: string | null;
};

export default function AdminPlantas() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [plantas, setPlantas] = useState<PlantaAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargarPlantas = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("http://localhost:3000/api/admin/plantas", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || "Error al listar plantas");
      }

      setPlantas(data);
    } catch (error: any) {
      setError(error.message || "Error al listar plantas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPlantas();
  }, []);

  const obtenerImagen = (imagen: string | null) => {
    if (!imagen) return "https://via.placeholder.com/300x200?text=Sin+imagen";
    return `http://localhost:3000/uploads/${imagen}`;
  };

  const eliminarPlanta = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Eliminar planta?",
      text: "Esta acción eliminará la planta del sistema.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#b85c50",
      cancelButtonColor: "#4c5f4e",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(`http://localhost:3000/api/admin/plantas/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.mensaje || "No se pudo eliminar");

      await Swal.fire({
        title: "Eliminada",
        text: "La planta fue eliminada correctamente.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });

      cargarPlantas();
    } catch (error: any) {
      Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo eliminar la planta",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  const enviarRevision = async (id: number) => {
    const result = await Swal.fire({
      title: "¿Enviar a revisión?",
      text: "La planta pasará a estado pendiente de revisión.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, enviar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#4c5f4e",
      cancelButtonColor: "#b85c50",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(
        `http://localhost:3000/api/admin/plantas/${id}/enviar-revision`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.mensaje || "No se pudo enviar");

      await Swal.fire({
        title: "Enviada",
        text: "La planta fue enviada a revisión.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });

      cargarPlantas();
    } catch (error: any) {
      Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo enviar a revisión",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Gestión de plantas</span>
          <h1>Plantas medicinales</h1>
          <p>
            Administra el catálogo, prepara plantas para revisión y controla qué
            contenido será visible en Yolia.
          </p>
        </div>

        <button
          className="admin-primary-btn"
          onClick={() => navigate("/admin/plantas/nueva")}
        >
          <Plus size={18} />
          Nueva planta
        </button>
      </section>

      <section className="admin-dashboard-card">
        {loading ? (
          <p className="admin-muted">Cargando plantas...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : plantas.length === 0 ? (
          <div className="admin-empty-state">
            <Leaf size={28} />
            <h3>Aún no hay plantas</h3>
            <p>Cuando registres plantas aparecerán en esta sección.</p>
          </div>
        ) : (
          <div className="admin-plants-grid">
            {plantas.map((planta) => (
              <article key={planta.id_planta} className="admin-plant-card">
                <img
                  src={obtenerImagen(planta.imagen_principal)}
                  alt={planta.nombre_comun}
                  className="admin-plant-card-img"
                />

                <div className="admin-plant-card-body">
                  <div className="admin-plant-card-top">
                    <span className={`admin-status ${planta.estado_revision}`}>
                      {planta.estado_revision.replace("_", " ")}
                    </span>
                  </div>

                  <h3>{planta.nombre_comun}</h3>
                  <p>{planta.nombre_cientifico}</p>
                  <small>{planta.categoria || "Sin categoría"}</small>

                  <div className="admin-plant-actions">
                    <button
                      onClick={() =>
                        navigate(`/admin/plantas/editar/${planta.id_planta}`)
                      }
                    >
                      <Pencil size={16} />
                      Editar
                    </button>

                    {planta.estado_revision === "borrador" && (
                      <button onClick={() => enviarRevision(planta.id_planta)}>
                        <Send size={16} />
                        Enviar
                      </button>
                    )}

                    <button
                      className="danger"
                      onClick={() => eliminarPlanta(planta.id_planta)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}