
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AlertTriangle,
  ArrowLeft,
  Heart,
  FlaskConical,
  Info,
  Leaf,
  Pill,
  Ruler,
  ShieldCheck,
} from "lucide-react";

import "../styles/plantaDetalle.css";

import { API_URL } from "../config/api";
import { obtenerToken, obtenerUsuarioSesion } from "../utils/auth";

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

type Favorito = {
  id_planta: number;
};

const PLACEHOLDER_PRINCIPAL =
  "https://placehold.co/1200x700?text=Sin+imagen";

const PLACEHOLDER_RELACIONADA =
  "https://placehold.co/600x400?text=Sin+imagen";

function limpiarApiUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

function construirRutaImagen(
  imagen: string | null | undefined,
  placeholder: string
): string {
  if (!imagen) {
    return placeholder;
  }

  if (
    imagen.startsWith("http://") ||
    imagen.startsWith("https://") ||
    imagen.startsWith("data:")
  ) {
    return imagen;
  }

  const nombreImagen = imagen
    .replace(/^\/+/, "")
    .replace(/^uploads\//, "");

  return `${limpiarApiUrl(API_URL)}/uploads/${nombreImagen}`;
}

async function obtenerMensajeError(
  respuesta: Response
): Promise<string> {
  try {
    const data = await respuesta.json();

    return (
      data?.mensaje ||
      data?.message ||
      data?.error ||
      "Ocurrió un problema con la solicitud."
    );
  } catch {
    return "Ocurrió un problema con la solicitud.";
  }
}

export default function PlantaDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const usuario = obtenerUsuarioSesion();
  const token = obtenerToken();

  const [planta, setPlanta] = useState<Planta | null>(null);

  const [plantasRelacionadas, setPlantasRelacionadas] =
    useState<PlantaRelacionada[]>([]);

  const [favoritos, setFavoritos] = useState<number[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoFavorito, setActualizandoFavorito] =
    useState(false);

  const apiBase = useMemo(() => limpiarApiUrl(API_URL), []);

  const mostrarToast = (
    icono: "success" | "error" | "info" | "warning",
    mensaje: string
  ) => {
    void Swal.fire({
      toast: true,
      position: "top-end",
      icon: icono,
      title: mensaje,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
      background: "#ffffff",
      color: "#173f2c",

      didOpen: (toast) => {
        toast.addEventListener(
          "mouseenter",
          Swal.stopTimer
        );

        toast.addEventListener(
          "mouseleave",
          Swal.resumeTimer
        );
      },
    });
  };

  const recargarFavoritos = useCallback(async () => {
    if (!usuario || !token) {
      setFavoritos([]);
      return;
    }

    try {
      const respuesta = await fetch(
        `${apiBase}/api/favoritos`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (!respuesta.ok) {
        console.error(
          "No se pudieron cargar los favoritos:",
          respuesta.status
        );
        return;
      }

      const data: Favorito[] = await respuesta.json();

      setFavoritos(
        Array.isArray(data)
          ? data.map((item) => Number(item.id_planta))
          : []
      );
    } catch (err) {
      console.error(
        "Error al cargar favoritos:",
        err
      );
    }
  }, [apiBase, token, usuario]);

  useEffect(() => {
    void recargarFavoritos();
  }, [recargarFavoritos]);

  useEffect(() => {
    const cargarDetalle = async () => {
      if (!id) {
        setError(
          "No se recibió el identificador de la planta."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setPlanta(null);
        setPlantasRelacionadas([]);

        const respuesta = await fetch(
          `${apiBase}/api/plantas/${encodeURIComponent(id)}`,
          {
            headers: {
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        if (!respuesta.ok) {
          const mensaje =
            await obtenerMensajeError(respuesta);

          throw new Error(
            respuesta.status === 404
              ? "No se encontró la planta solicitada."
              : mensaje
          );
        }

        const data: Planta = await respuesta.json();

        if (!data || !data.id_planta) {
          throw new Error(
            "La respuesta del servidor no contiene los datos de la planta."
          );
        }

        setPlanta({
          ...data,
          id_planta: Number(data.id_planta),
        });
      } catch (err) {
        console.error(
          "Error al cargar el detalle:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar la información de la planta."
        );
      } finally {
        setLoading(false);
      }
    };

    void cargarDetalle();
  }, [apiBase, id]);

  useEffect(() => {
    const cargarRelacionadas = async () => {
      if (!planta) return;

      try {
        const respuesta = await fetch(
          `${apiBase}/api/plantas`,
          {
            headers: {
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        if (!respuesta.ok) {
          console.error(
            "No se pudieron cargar las plantas relacionadas:",
            respuesta.status
          );
          return;
        }

        const data: PlantaRelacionada[] =
          await respuesta.json();

        if (!Array.isArray(data)) {
          setPlantasRelacionadas([]);
          return;
        }

        const relacionadas = data
          .filter((item) => {
            const idDiferente =
              Number(item.id_planta) !==
              Number(planta.id_planta);

            const mismaCategoria =
              item.categoria
                ?.trim()
                .toLowerCase() ===
              planta.categoria
                ?.trim()
                .toLowerCase();

            return idDiferente && mismaCategoria;
          })
          .slice(0, 3);

        setPlantasRelacionadas(relacionadas);
      } catch (err) {
        console.error(
          "Error al cargar plantas relacionadas:",
          err
        );
      }
    };

    void cargarRelacionadas();
  }, [apiBase, planta]);

  const rutaImagen = useMemo(() => {
    return construirRutaImagen(
      planta?.imagen_principal,
      PLACEHOLDER_PRINCIPAL
    );
  }, [planta?.imagen_principal]);

  const obtenerRutaRelacionada = (
    imagen: string | null | undefined
  ): string => {
    return construirRutaImagen(
      imagen,
      PLACEHOLDER_RELACIONADA
    );
  };

  const manejarErrorImagenPrincipal = (
    event: React.SyntheticEvent<HTMLImageElement>
  ) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src =
      PLACEHOLDER_PRINCIPAL;
  };

  const manejarErrorImagenRelacionada = (
    event: React.SyntheticEvent<HTMLImageElement>
  ) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src =
      PLACEHOLDER_RELACIONADA;
  };

  const manejarFavorito = async () => {
    if (!planta || actualizandoFavorito) return;

    if (!usuario || !token) {
      const resultado = await Swal.fire({
        title: "Inicia sesión",
        text:
          "Necesitas iniciar sesión para agregar plantas a tus favoritos.",
        icon: "info",
        showCancelButton: true,
        confirmButtonText:
          "Ir al inicio de sesión",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#4c5f4e",
        cancelButtonColor: "#8b948c",
      });

      if (resultado.isConfirmed) {
        navigate("/login");
      }

      return;
    }

    const yaEsFavorita = favoritos.includes(
      planta.id_planta
    );

    try {
      setActualizandoFavorito(true);

      if (yaEsFavorita) {
        const resultado = await Swal.fire({
          title: "¿Quitar de favoritos?",
          text:
            "Esta planta dejará de aparecer en tu lista de favoritos.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, quitar",
          cancelButtonText: "Cancelar",
          confirmButtonColor: "#4c5f4e",
          cancelButtonColor: "#b85c50",
          reverseButtons: true,
        });

        if (!resultado.isConfirmed) {
          return;
        }

        const respuesta = await fetch(
          `${apiBase}/api/favoritos/${planta.id_planta}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "true",
            },
          }
        );

        if (!respuesta.ok) {
          const mensaje =
            await obtenerMensajeError(respuesta);
          throw new Error(mensaje);
        }

        setFavoritos((favoritosActuales) =>
          favoritosActuales.filter(
            (idFavorito) =>
              idFavorito !== planta.id_planta
          )
        );

        mostrarToast(
          "success",
          "Planta eliminada de favoritos"
        );
      } else {
        const respuesta = await fetch(
          `${apiBase}/api/favoritos`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
              "ngrok-skip-browser-warning": "true",
            },
            body: JSON.stringify({
              id_planta: planta.id_planta,
            }),
          }
        );

        if (!respuesta.ok) {
          const mensaje =
            await obtenerMensajeError(respuesta);
          throw new Error(mensaje);
        }

        setFavoritos((favoritosActuales) => [
          ...favoritosActuales,
          planta.id_planta,
        ]);

        mostrarToast(
          "success",
          "Planta agregada a favoritos"
        );
      }
    } catch (err) {
      console.error(
        "Error al actualizar favoritos:",
        err
      );

      await recargarFavoritos();

      await Swal.fire({
        title: "Ocurrió un problema",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo actualizar la lista de favoritos.",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setActualizandoFavorito(false);
    }
  };

  const esFavorita = planta
    ? favoritos.includes(planta.id_planta)
    : false;

  if (loading) {
    return (
      <main className="detalle-page">
        <section className="detalle-state-card">
          <h2>Cargando información...</h2>
          <p>
            Estamos consultando los datos de la planta.
          </p>
        </section>
      </main>
    );
  }

  if (error || !planta) {
    return (
      <main className="detalle-page">
        <section className="detalle-state-card detalle-error-card">
          <h2>Ocurrió un problema</h2>

          <p>
            {error || "No se encontró la planta."}
          </p>

          <button
            type="button"
            className="detalle-back-btn"
            onClick={() => navigate("/catalogo")}
          >
            <ArrowLeft size={18} />
            Volver al catálogo
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="detalle-page">
      <button
        type="button"
        className="detalle-back-btn"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={18} />
        Volver
      </button>

      <section className="detalle-hero">
        <div className="detalle-hero-image-wrap">
          <img
            src={rutaImagen}
            alt={planta.nombre_comun}
            className="detalle-hero-img"
            onError={manejarErrorImagenPrincipal}
          />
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

          <p className="detalle-scientific">
            {planta.nombre_cientifico}
          </p>

          <p className="detalle-intro">
            {planta.habitat ||
              "Información general próximamente."}
          </p>

          <button
            type="button"
            className="detalle-fav-btn"
            onClick={manejarFavorito}
            disabled={actualizandoFavorito}
            aria-pressed={esFavorita}
            aria-label={
              esFavorita
                ? "Quitar de favoritos"
                : "Agregar a favoritos"
            }
          >
            <Heart
              size={19}
              fill={
                esFavorita
                  ? "currentColor"
                  : "none"
              }
            />

            {actualizandoFavorito
              ? "Actualizando..."
              : esFavorita
                ? "En favoritos"
                : "Agregar a favoritos"}
          </button>
        </div>
      </section>

      {planta.centro_investigacion && (
        <section className="detalle-validation-panel">
          <div className="validation-icon">
            <ShieldCheck size={24} />
          </div>

          <div>
            <h3>
              Validada por un centro de investigación
            </h3>

            <p>
              <strong>Aprobado por:</strong>{" "}
              {planta.centro_investigacion}
            </p>

            <p>
              <strong>Fecha de validación:</strong>{" "}
              {planta.fecha_aprobacion
                ? new Date(
                    planta.fecha_aprobacion
                  ).toLocaleDateString("es-MX")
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

          <p>
            {planta.indicaciones ||
              "Información próximamente."}
          </p>
        </article>

        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Info size={22} />
          </div>

          <h3>Detalles</h3>

          <p>
            <strong>Categoría:</strong>{" "}
            {planta.categoria}
          </p>

          <p>
            <strong>Parte utilizada:</strong>{" "}
            {planta.parte_utilizada ||
              "No disponible"}
          </p>
        </article>
      </section>

      <section className="detalle-card detalle-wide-card">
        <div className="detalle-card-icon">
          <FlaskConical size={22} />
        </div>

        <h3>Preparación</h3>

        <p>
          {planta.preparacion ||
            "Información próximamente."}
        </p>
      </section>

      <section className="detalle-grid">
        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Pill size={22} />
          </div>

          <h3>Administración</h3>

          <p>
            {planta.administracion ||
              "No disponible"}
          </p>
        </article>

        <article className="detalle-card">
          <div className="detalle-card-icon">
            <Ruler size={22} />
          </div>

          <h3>Dosis</h3>

          <p>
            {planta.dosis || "No disponible"}
          </p>
        </article>
      </section>

      <section className="detalle-warning-card">
        <div className="detalle-card-icon warning">
          <AlertTriangle size={22} />
        </div>

        <div>
          <h3>Nota importante</h3>

          <p>
            La información presentada en Yolia es de
            consulta y apoyo. No sustituye la atención
            médica profesional, el diagnóstico ni el
            tratamiento.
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
                role="button"
                tabIndex={0}
                onClick={() =>
                  navigate(
                    `/planta/${item.id_planta}`
                  )
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    navigate(
                      `/planta/${item.id_planta}`
                    );
                  }
                }}
              >
                <img
                  src={obtenerRutaRelacionada(
                    item.imagen_principal
                  )}
                  alt={item.nombre_comun}
                  className="relacionada-img"
                  loading="lazy"
                  onError={
                    manejarErrorImagenRelacionada
                  }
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
