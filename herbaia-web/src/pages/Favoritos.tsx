import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "../styles/favoritos.css";
import { obtenerUsuarioSesion, obtenerToken } from "../utils/auth";

type PlantaFavorita = {
  id_favorito: number;
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string;
  imagen_principal: string | null;
};

export default function Favoritos() {
  const navigate = useNavigate();
  const usuario = obtenerUsuarioSesion();
  const token = obtenerToken();

  const [favoritas, setFavoritas] = useState<PlantaFavorita[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const obtenerRutaImagen = (nombreImagen: string | null) => {
    if (!nombreImagen) {
      return "https://via.placeholder.com/600x400?text=Sin+imagen";
    }

    return `http://localhost:3000/uploads/${nombreImagen}`;
  };

  const cargarFavoritos = async () => {
    if (!usuario || !token) {
      setFavoritas([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const respuesta = await fetch("http://localhost:3000/api/favoritos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!respuesta.ok) {
        throw new Error("No se pudieron cargar los favoritos");
      }

      const data: PlantaFavorita[] = await respuesta.json();
      setFavoritas(data);
    } catch (err) {
      console.error("Error al cargar favoritos:", err);
      setError("No se pudieron cargar tus favoritas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarFavoritos();
  }, []);

  const quitarFavorito = async (id_planta: number) => {
    if (!token) return;

    const result = await Swal.fire({
      title: "¿Quitar de favoritos?",
      text: "Esta planta dejará de aparecer en tu lista de favoritas.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, quitar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#2f6f4f",
      cancelButtonColor: "#d62828",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const respuesta = await fetch(
        `http://localhost:3000/api/favoritos/${id_planta}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!respuesta.ok) {
        throw new Error("No se pudo eliminar el favorito");
      }

      await Swal.fire({
        title: "Eliminado",
        text: "La planta se quitó de tus favoritos.",
        icon: "success",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#2f6f4f",
      });

      await cargarFavoritos();
    } catch (err) {
      console.error("Error al quitar favorito:", err);

      await Swal.fire({
        title: "Ocurrió un problema",
        text: "No se pudo quitar la planta de favoritos.",
        icon: "error",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#d62828",
      });
    }
  };

  if (!usuario || !token) {
    return (
      <main className="favoritos-page">
        <div className="favoritos-container">
          <div className="favoritos-empty">
            <h3>Necesitas iniciar sesión</h3>
            <p>Inicia sesión para ver tus plantas favoritas.</p>
            <button onClick={() => navigate("/login")}>Ir a login</button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="favoritos-page">
      <div className="favoritos-container">
        <div className="favoritos-header">
          <h1>Mis favoritas</h1>
          <p>
            Aquí puedes ver las plantas que has guardado dentro de HerbaIA.
          </p>
        </div>

        {loading ? (
          <div className="favoritos-empty">
            <h3>Cargando favoritas...</h3>
            <p>Espera un momento mientras consultamos la base de datos.</p>
          </div>
        ) : error ? (
          <div className="favoritos-empty">
            <h3 style={{ color: "#b02a2a" }}>Ocurrió un problema</h3>
            <p>{error}</p>
          </div>
        ) : favoritas.length === 0 ? (
          <div className="favoritos-empty">
            <h3>No tienes plantas guardadas</h3>
            <p>Explora el catálogo y agrega algunas a favoritos.</p>
            <button onClick={() => navigate("/catalogo")}>
              Ir al catálogo
            </button>
          </div>
        ) : (
          <div className="favoritos-grid">
            {favoritas.map((planta) => (
              <article key={planta.id_planta} className="favorito-card">
                <img
                  src={obtenerRutaImagen(planta.imagen_principal)}
                  alt={planta.nombre_comun}
                  className="favorito-img"
                />

                <div className="favorito-body">
                  <h3>{planta.nombre_comun}</h3>

                  <p>
                    <strong>Nombre científico:</strong>{" "}
                    {planta.nombre_cientifico}
                  </p>

                  <p>
                    <strong>Categoría:</strong> {planta.categoria}
                  </p>

                  <div className="favorito-actions">
                    <button
                      onClick={() => navigate(`/planta/${planta.id_planta}`)}
                    >
                      Ver detalle
                    </button>

                    <button onClick={() => quitarFavorito(planta.id_planta)}>
                      Quitar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}