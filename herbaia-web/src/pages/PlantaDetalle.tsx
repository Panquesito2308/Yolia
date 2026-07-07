import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Leaf,
  Info,
  ShieldCheck,
  FlaskConical,
  Pill,
  Ruler,
  AlertTriangle,
} from "lucide-react";
import "../styles/plantaDetalle.css";
import { obtenerUsuarioSesion, obtenerToken } from "../utils/auth";

type Planta = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  habitat?: string | null;
  indicaciones?: string | null;
  parte_utilizada?: string | null;
  preparacion?: string | null;
  administracion?: string | null;
  dosis?: string | null;
  imagen_principal?: string | null;
  centro_investigacion?: string | null;
  fecha_aprobacion?: string | null;
  categoria: string;
};

type PlantaRelacionada = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string;
  imagen_principal?: string | null;
};

export default function PlantaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const usuario = obtenerUsuarioSesion();
  const token = obtenerToken();

  const [planta, setPlanta] = useState<Planta | null>(null);
  const [plantasRelacionadas, setPlantasRelacionadas] = useState<PlantaRelacionada[]>([]);
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    } catch (err) {
      console.error("Error al recargar favoritos:", err);
    }
  };

  useEffect(() => {
    recargarFavoritos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario?.id_usuario, token]);

  useEffect(() => {
    const cargarDetalle = async () => {
      try {
        setLoading(true);
        setError("");

        const respuesta = await fetch(`http://localhost:3000/api/plantas/${id}`);

        if (!respuesta.ok) {
          throw new Error("No se pudo cargar la planta");
        }

        const data: Planta = await respuesta.json();
        setPlanta(data);
      } catch (err) {
        console.error("Error al cargar detalle:", err);
        setError("No se pudo cargar la información de la planta.");
      } finally {
        setLoading(false);
      }
    };

    if (id) cargarDetalle();
  }, [id]);

  useEffect(() => {
    const cargarRelacionadas = async () => {
      try {
        const respuesta = await fetch("http://localhost:3000/api/plantas");
        if (!respuesta.ok) return;

        const data: PlantaRelacionada[] = await respuesta.json();

        if (planta) {
          const relacionadas = data
            .filter(
              (item) =>
                item.id_planta !== planta.id_planta &&
                item.categoria === planta.categoria
            )
            .slice(0, 3);

          setPlantasRelacionadas(relacionadas);
        }
      } catch (err) {
        console.error("Error al cargar relacionadas:", err);
      }
    };

    if (planta) cargarRelacionadas();
  }, [planta]);

  const rutaImagen = useMemo(() => {
    if (!planta?.imagen_principal) {
      return "https://via.placeholder.com/1200x700?text=Sin+imagen";
    }

    return `http://localhost:3000/uploads/${planta.imagen_principal}`;
  }, [planta]);

  const obtenerRutaRelacionada = (imagen: string | null | undefined) => {
    if (!imagen) return "https://via.placeholder.com/600x400?text=Sin+imagen";
    return `http://localhost:3000/uploads/${imagen}`;
  };

  const manejarFavorito = async () => {
    if (!planta) return;

    if (!usuario || !token) {
      await Swal.fire({
        title: "Inicia sesión",
        text: "Necesitas iniciar sesión para guardar favoritas.",
        icon: "info",
        confirmButtonText: "Ir a login",
        confirmButtonColor: "#4c5f4e",
      });

      navigate("/login");
      return;
    }

    const yaEsFavorita = favoritos.includes(planta.id_planta);

    try {
      if (yaEsFavorita) {
        const result = await Swal.fire({
          title: "¿Quitar de favoritos?",
          text: "Esta planta dejará de aparecer en tu lista.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, quitar",
          cancelButtonText: "Cancelar",
          confirmButtonColor: "#4c5f4e",
          cancelButtonColor: "#b85c50",
          reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        const respuesta = await fetch(
          `http://localhost:3000/api/favoritos/${planta.id_planta}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!respuesta.ok) throw new Error("No se pudo eliminar el favorito");

        await recargarFavoritos();

        await Swal.fire({
          title: "Eliminado",
          text: "La planta se quitó de tus favoritos.",
          icon: "success",
          confirmButtonColor: "#4c5f4e",
        });
      } else {
        const respuesta = await fetch("http://localhost:3000/api/favoritos", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id_planta: planta.id_planta,
          }),
        });

        if (!respuesta.ok) throw new Error("No se pudo guardar en favoritos");

        await recargarFavoritos();

        await Swal.fire({
          title: "Guardada",
          text: "La planta se agregó a tus favoritos.",
          icon: "success",
          confirmButtonColor: "#4c5f4e",
        });
      }
    } catch (err) {
      console.error("Error en favoritos:", err);

      await Swal.fire({
        title: "Ocurrió un problema",
        text: "No se pudo actualizar favoritos.",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  const esFavorita = planta ? favoritos.includes(planta.id_planta) : false;

  if (loading) {
    return (
      <main className="detalle-page">
        <section className="detalle-state-card">
          <h2>Cargando información...</h2>
          <p>Estamos consultando los datos de la planta.</p>
        </section>
      </main>
    );
  }

  if (error || !planta) {
    return (
      <main className="detalle-page">
        <section className="detalle-state-card detalle-error-card">
          <h2>Ocurrió un problema</h2>
          <p>{error || "No se encontró la planta."}</p>
          <button className="detalle-back-btn" onClick={() => navigate("/catalogo")}>
            Volver al catálogo
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="detalle-page">
      <button className="detalle-back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} />
        Volver
      </button>

      <section className="detalle-hero">
        <div className="detalle-hero-image-wrap">
          <img src={rutaImagen} alt={planta.nombre_comun} className="detalle-hero-img" />
        </div>

        <div className="detalle-hero-content">
          <div className="detalle-badges">
            <span>{planta.categoria}</span>
            {planta.centro_investigacion && (
              <span className="validated-badge">
                <ShieldCheck size={15} />
                Validada
              </span>
            )}
          </div>

          <h1>{planta.nombre_comun}</h1>
          <p className="detalle-scientific">{planta.nombre_cientifico}</p>

          <p className="detalle-intro">
            {planta.habitat || "Información general próximamente."}
          </p>

          <button className="detalle-fav-btn" onClick={manejarFavorito}>
            {esFavorita ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}
            {esFavorita ? "Guardada" : "Guardar"}
          </button>
        </div>
      </section>

      {planta.centro_investigacion && (
        <section className="detalle-validation-panel">
          <div className="validation-icon">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3>Validada por centro de investigación</h3>
            <p>
              <strong>Aprobado por:</strong> {planta.centro_investigacion}
            </p>
            <p>
              <strong>Fecha de validación:</strong>{" "}
              {planta.fecha_aprobacion
                ? new Date(planta.fecha_aprobacion).toLocaleDateString("es-MX")
                : "No disponible"}
            </p>
          </div>
        </section>
      )}

      <section className="detalle-grid">
        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Leaf size={22} />
          </div>
          <h3>Uso medicinal</h3>
          <p>{planta.indicaciones || "Información próximamente."}</p>
        </article>

        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Info size={22} />
          </div>
          <h3>Detalles</h3>
          <p>
            <strong>Categoría:</strong> {planta.categoria}
          </p>
          <p>
            <strong>Parte utilizada:</strong> {planta.parte_utilizada || "-"}
          </p>
        </article>
      </section>

      <section className="detalle-card detalle-wide-card">
        <div className="detalle-card-icon">
          <FlaskConical size={22} />
        </div>
        <h3>Preparación</h3>
        <p>{planta.preparacion || "Información próximamente."}</p>
      </section>

      <section className="detalle-grid">
        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Pill size={22} />
          </div>
          <h3>Administración</h3>
          <p>{planta.administracion || "-"}</p>
        </article>

        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Ruler size={22} />
          </div>
          <h3>Dosis</h3>
          <p>{planta.dosis || "-"}</p>
        </article>
      </section>

      <section className="detalle-warning-card">
        <div className="detalle-card-icon warning">
          <AlertTriangle size={22} />
        </div>
        <div>
          <h3>Nota importante</h3>
          <p>
            La información presentada en Yolia es de consulta y apoyo. No sustituye
            atención médica profesional, diagnóstico ni tratamiento.
          </p>
        </div>
      </section>

      {plantasRelacionadas.length > 0 && (
        <section className="relacionadas-section">
          <h2>Plantas relacionadas</h2>

          <div className="relacionadas-grid">
            {plantasRelacionadas.map((item) => (
              <article
                key={item.id_planta}
                className="relacionada-card"
                onClick={() => navigate(`/planta/${item.id_planta}`)}
              >
                <img
                  src={obtenerRutaRelacionada(item.imagen_principal)}
                  alt={item.nombre_comun}
                  className="relacionada-img"
                />

                <div className="relacionada-body">
                  <h3>{item.nombre_comun}</h3>
                  <p>{item.categoria}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}