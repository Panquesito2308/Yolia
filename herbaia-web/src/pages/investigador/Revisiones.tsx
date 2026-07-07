import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "../../styles/investigador.css";
import { obtenerToken } from "../../utils/auth";

type PlantaRevision = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  familia_botanica: string | null;
  descripcion: string | null;
  indicaciones: string | null;
  beneficios: string | null;
  nivel_evidencia: string | null;
  imagen_principal: string | null;
  estado_revision: string;
  categoria: string | null;
};

export default function Revisiones() {
  const token = obtenerToken();

  const [plantas, setPlantas] = useState<PlantaRevision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const cargarPendientes = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("http://localhost:3000/api/investigador/revisiones", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudieron cargar las revisiones");
      }

      setPlantas(data);
    } catch (error: any) {
      setError(error.message || "No se pudieron cargar las revisiones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPendientes();
  }, []);

  const obtenerImagen = (imagen: string | null) => {
    if (!imagen) return "https://via.placeholder.com/800x500?text=Sin+imagen";
    return `http://localhost:3000/uploads/${imagen}`;
  };

  const revisar = async (id_planta: number, decision: "aprobada" | "rechazada") => {
    const resultado = await Swal.fire({
      title: decision === "aprobada" ? "Aprobar planta" : "Rechazar planta",
      input: "textarea",
      inputLabel: "Observaciones",
      inputPlaceholder:
        decision === "aprobada"
          ? "Puedes agregar una nota de aprobación..."
          : "Explica el motivo del rechazo...",
      inputAttributes: {
        "aria-label": "Observaciones",
      },
      showCancelButton: true,
      confirmButtonText: decision === "aprobada" ? "Aprobar" : "Rechazar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: decision === "aprobada" ? "#2f6f4f" : "#d62828",
      cancelButtonColor: "#617066",
    });

    if (!resultado.isConfirmed) return;

    const observaciones = resultado.value || "";

    try {
      const res = await fetch(
        `http://localhost:3000/api/investigador/revisiones/${id_planta}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            decision,
            observaciones,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || "No se pudo registrar la revisión");
      }

      await Swal.fire({
        title: "Revisión registrada",
        text: data.mensaje,
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      cargarPendientes();
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo registrar la revisión",
        icon: "error",
        confirmButtonColor: "#d62828",
      });
    }
  };

  return (
    <main className="invest-page">
      <section className="invest-hero">
        <span className="invest-badge">Panel investigador</span>
        <h1>Revisión de plantas medicinales</h1>
        <p>
          Evalúa las plantas enviadas por administración antes de que sean visibles
          para los usuarios y usadas en recomendaciones.
        </p>
      </section>

      {loading ? (
        <section className="invest-empty">
          <p>Cargando revisiones pendientes...</p>
        </section>
      ) : error ? (
        <section className="invest-empty error">
          <p>{error}</p>
        </section>
      ) : plantas.length === 0 ? (
        <section className="invest-empty">
          <h3>No hay plantas pendientes</h3>
          <p>Cuando administración envíe plantas a revisión aparecerán aquí.</p>
        </section>
      ) : (
        <section className="invest-grid">
          {plantas.map((planta) => (
            <article key={planta.id_planta} className="invest-card">
              <img
                src={obtenerImagen(planta.imagen_principal)}
                alt={planta.nombre_comun}
                className="invest-img"
              />

              <div className="invest-body">
                <div className="invest-top">
                  <span>{planta.categoria || "Sin categoría"}</span>
                  <strong>{planta.nivel_evidencia || "tradicional"}</strong>
                </div>

                <h2>{planta.nombre_comun}</h2>
                <p className="invest-scientific">{planta.nombre_cientifico}</p>

                {planta.familia_botanica && (
                  <p>
                    <strong>Familia:</strong> {planta.familia_botanica}
                  </p>
                )}

                {planta.descripcion && (
                  <p>
                    <strong>Descripción:</strong> {planta.descripcion}
                  </p>
                )}

                {planta.indicaciones && (
                  <p>
                    <strong>Uso tradicional:</strong> {planta.indicaciones}
                  </p>
                )}

                {planta.beneficios && (
                  <p>
                    <strong>Beneficios:</strong> {planta.beneficios}
                  </p>
                )}

                <div className="invest-actions">
                  <button
                    className="approve"
                    onClick={() => revisar(planta.id_planta, "aprobada")}
                  >
                    Aprobar
                  </button>

                  <button
                    className="reject"
                    onClick={() => revisar(planta.id_planta, "rechazada")}
                  >
                    Rechazar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}