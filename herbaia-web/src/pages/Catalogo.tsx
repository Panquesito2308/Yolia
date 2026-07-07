import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import "../styles/catalogo.css";
import { obtenerUsuarioSesion, obtenerToken } from "../utils/auth";

type Planta = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string;
  imagen_principal: string | null;
};

export default function Catalogo() {
  const [plantasData, setPlantasData] = useState<Planta[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const usuario = obtenerUsuarioSesion();
  const token = obtenerToken();

  useEffect(() => {
    const categoriaUrl = searchParams.get("categoria");
    setCategoriaActiva(categoriaUrl || "Todas");
  }, [searchParams]);

  useEffect(() => {
    const cargarPlantas = async () => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch("http://localhost:3000/api/plantas");

        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar las plantas");
        }

        const data: Planta[] = await respuesta.json();
        setPlantasData(data);
      } catch (err) {
        console.error("Error al cargar plantas:", err);
        setError("No se pudieron cargar las plantas desde el servidor.");
      } finally {
        setCargando(false);
      }
    };

    cargarPlantas();
  }, []);

  const recargarFavoritos = async () => {
    if (!usuario || !token) {
      setFavoritos([]);
      return;
    }

    try {
      const respuesta = await fetch("http://localhost:3000/api/favoritos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!respuesta.ok) return;

      const data = await respuesta.json();
      setFavoritos(data.map((item: { id_planta: number }) => item.id_planta));
    } catch (error) {
      console.error("Error al recargar favoritos:", error);
    }
  };

  useEffect(() => {
    recargarFavoritos();
  }, [usuario?.id_usuario, token]);

  const categorias = useMemo(() => {
    const categoriasUnicas = [...new Set(plantasData.map((p) => p.categoria))];
    return ["Todas", ...categoriasUnicas];
  }, [plantasData]);

  const plantasFiltradas = useMemo(() => {
    return plantasData.filter((planta) => {
      const coincideBusqueda =
        planta.nombre_comun.toLowerCase().includes(busqueda.toLowerCase()) ||
        planta.nombre_cientifico.toLowerCase().includes(busqueda.toLowerCase()) ||
        planta.categoria.toLowerCase().includes(busqueda.toLowerCase());

      const coincideCategoria =
        categoriaActiva === "Todas" || planta.categoria === categoriaActiva;

      return coincideBusqueda && coincideCategoria;
    });
  }, [plantasData, busqueda, categoriaActiva]);

  const cambiarCategoria = (cat: string) => {
    setCategoriaActiva(cat);

    if (cat === "Todas") {
      setSearchParams({});
    } else {
      setSearchParams({ categoria: cat });
    }
  };

  const manejarFavorito = async (id_planta: number) => {
    if (!usuario || !token) {
      await Swal.fire({
        title: "Inicia sesión",
        text: "Necesitas iniciar sesión para guardar favoritas.",
        icon: "info",
        confirmButtonText: "Ir a login",
        confirmButtonColor: "#2f6f4f",
      });

      navigate("/login");
      return;
    }

    try {
      const yaEsFavorito = favoritos.includes(id_planta);

      if (yaEsFavorito) {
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

        await recargarFavoritos();

        await Swal.fire({
          title: "Eliminado",
          text: "La planta se quitó de tus favoritos.",
          icon: "success",
          confirmButtonText: "Aceptar",
          confirmButtonColor: "#2f6f4f",
        });
      } else {
        const respuesta = await fetch("http://localhost:3000/api/favoritos", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id_planta,
          }),
        });

        if (!respuesta.ok) {
          throw new Error("No se pudo guardar en favoritos");
        }

        await recargarFavoritos();

        await Swal.fire({
          title: "Guardada",
          text: "La planta se agregó a tus favoritos.",
          icon: "success",
          confirmButtonText: "Aceptar",
          confirmButtonColor: "#2f6f4f",
        });
      }
    } catch (error) {
      console.error("Error al actualizar favoritos:", error);

      await Swal.fire({
        title: "Ocurrió un problema",
        text: "No se pudo actualizar favoritos.",
        icon: "error",
        confirmButtonText: "Aceptar",
        confirmButtonColor: "#d62828",
      });
    }
  };

  const obtenerRutaImagen = (nombreImagen: string | null) => {
    if (!nombreImagen) {
      return "https://via.placeholder.com/600x400?text=Sin+imagen";
    }

    return `http://localhost:3000/uploads/${nombreImagen}`;
  };

  return (
    <main className="catalogo-page">
      <div className="catalogo-container">
        <div className="catalogo-header">
          <h1 className="catalogo-title">Catálogo de plantas medicinales</h1>
          <p className="catalogo-subtitle">
            Explora distintas plantas, filtra por categoría y consulta su información.
          </p>

          <div className="catalogo-topbar">
            <input
              type="text"
              placeholder="Buscar por nombre, nombre científico o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="catalogo-search"
            />

            <div className="catalogo-results">
              Resultados: {plantasFiltradas.length}
            </div>
          </div>

          <div className="catalogo-filters">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => cambiarCategoria(cat)}
                className={`catalogo-filter-btn ${
                  categoriaActiva === cat ? "active" : ""
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="catalogo-grid">
          {plantasFiltradas.map((planta) => {
            const esFav = favoritos.includes(planta.id_planta);

            return (
              <article key={planta.id_planta} className="planta-card">
                <div className="planta-image-wrap">
                  <img
                    src={obtenerRutaImagen(planta.imagen_principal)}
                    alt={planta.nombre_comun}
                    className="planta-image"
                  />

                  <button
                    onClick={() => manejarFavorito(planta.id_planta)}
                    className={`planta-favorite-btn ${esFav ? "active" : ""}`}
                  >
                    {esFav ? "♥" : "♡"}
                  </button>
                </div>

                <div className="planta-body">
                  <h3 className="planta-name">{planta.nombre_comun}</h3>

                  <p><strong>Nombre científico:</strong> {planta.nombre_cientifico}</p>
                  <p><strong>Categoría:</strong> {planta.categoria}</p>

                  <div className="planta-actions">
                    <button
                      onClick={() => navigate(`/planta/${planta.id_planta}`)}
                      className="btn-detail"
                    >
                      Ver detalle
                    </button>

                    <button
                      onClick={() => manejarFavorito(planta.id_planta)}
                      className="btn-save"
                    >
                      {esFav ? "Guardada" : "Guardar"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}