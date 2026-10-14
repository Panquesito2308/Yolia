import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  Heart,
  HeartOff,
  Leaf,
  LoaderCircle,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import {
  obtenerToken,
  obtenerUsuarioSesion,
} from "../utils/auth";

import "../styles/favoritos.css";

/* =====================================================
   TIPOS
===================================================== */

type PlantaFavorita = {
  id_favorito: number;
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string;
  imagen_principal: string | null;
};

type RespuestaError = {
  mensaje?: string;
  message?: string;
};

type UsuarioSesion = {
  id_usuario?: number;
  nombre?: string;
  email?: string;
  rol?: string;
};

/* =====================================================
   CONFIGURACIÓN
===================================================== */

const API_URL =
  import.meta.env.VITE_API_URL;

/* =====================================================
   LEER RESPUESTA JSON
===================================================== */

const leerRespuesta = async <T,>(
  respuesta: Response
): Promise<T> => {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
};

/* =====================================================
   COMPONENTE
===================================================== */

export default function Favoritos() {
  const navigate = useNavigate();

  /*
   * Se guardan una sola vez en el estado.
   * Así no se crea un objeto de usuario nuevo
   * cada vez que el componente se renderiza.
   */
  const [usuario] =
    useState<UsuarioSesion | null>(
      () =>
        obtenerUsuarioSesion() as
          | UsuarioSesion
          | null
    );

  const [token] = useState<string | null>(
    () => obtenerToken()
  );

  const idUsuario =
    usuario?.id_usuario ?? null;

  const [
    favoritas,
    setFavoritas,
  ] = useState<PlantaFavorita[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const [
    eliminando,
    setEliminando,
  ] = useState<number | null>(null);

  /* ===================================================
     OBTENER RUTA DE IMAGEN
  =================================================== */

  const obtenerRutaImagen = (
    nombreImagen: string | null
  ): string => {
    if (!nombreImagen) {
      return "/plantas/planta-default.jpg";
    }

    if (
      nombreImagen.startsWith("http://") ||
      nombreImagen.startsWith("https://")
    ) {
      return nombreImagen;
    }

    return (
      `${API_URL}/uploads/` +
      encodeURIComponent(nombreImagen)
    );
  };

  /* ===================================================
     CARGAR FAVORITOS
  =================================================== */

  const cargarFavoritos =
    useCallback(
      async (
        signal?: AbortSignal
      ): Promise<void> => {
        if (
          !idUsuario ||
          !token
        ) {
          setFavoritas([]);
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError("");

          if (!API_URL) {
            throw new Error(
              "No está configurada la variable VITE_API_URL."
            );
          }

          const respuesta =
            await fetch(
              `${API_URL}/api/favoritos`,
              {
                method: "GET",

                headers: {
                  Accept:
                    "application/json",

                  Authorization:
                    `Bearer ${token}`,

                  "ngrok-skip-browser-warning":
                    "true",
                },

                cache: "no-store",
                signal,
              }
            );

          const data =
            await leerRespuesta<
              | PlantaFavorita[]
              | RespuestaError
            >(respuesta);

          if (!respuesta.ok) {
            const respuestaError =
              data as RespuestaError;

            throw new Error(
              respuestaError.mensaje ||
                respuestaError.message ||
                "No se pudieron cargar tus favoritas."
            );
          }

          if (!Array.isArray(data)) {
            throw new Error(
              "El servidor no devolvió una lista válida de favoritos."
            );
          }

          setFavoritas(data);
        } catch (
          errorCapturado: unknown
        ) {
          /*
           * Cuando React StrictMode desmonta
           * temporalmente el componente,
           * abortamos la primera petición.
           * Ese aborto no debe mostrarse
           * como un error.
           */
          if (
            errorCapturado instanceof
              DOMException &&
            errorCapturado.name ===
              "AbortError"
          ) {
            return;
          }

          console.error(
            "Error al cargar favoritos:",
            errorCapturado
          );

          setFavoritas([]);

          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudieron cargar tus favoritas."
          );
        } finally {
          if (!signal?.aborted) {
            setLoading(false);
          }
        }
      },
      [
        idUsuario,
        token,
      ]
    );

  /* ===================================================
     CARGA INICIAL
  =================================================== */

  useEffect(() => {
    const controlador =
      new AbortController();

    void cargarFavoritos(
      controlador.signal
    );

    return () => {
      controlador.abort();
    };
  }, [cargarFavoritos]);

  /* ===================================================
     QUITAR FAVORITO
  =================================================== */

  const quitarFavorito =
    async (
      idPlanta: number
    ): Promise<void> => {
      if (
        !token ||
        eliminando !== null
      ) {
        return;
      }

      const resultado =
        await Swal.fire({
          title:
            "¿Quitar de favoritos?",

          text:
            "Esta planta dejará de aparecer en tu colección.",

          icon: "warning",

          showCancelButton: true,

          confirmButtonText:
            "Sí, quitar",

          cancelButtonText:
            "Conservar",

          confirmButtonColor:
            "#b6534c",

          cancelButtonColor:
            "#315f4e",

          reverseButtons: true,
        });

      if (!resultado.isConfirmed) {
        return;
      }

      try {
        setEliminando(idPlanta);

        const respuesta =
          await fetch(
            `${API_URL}/api/favoritos/${idPlanta}`,
            {
              method: "DELETE",

              headers: {
                Accept:
                  "application/json",

                Authorization:
                  `Bearer ${token}`,

                "ngrok-skip-browser-warning":
                  "true",
              },
            }
          );

        const data =
          await leerRespuesta<RespuestaError>(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              data.message ||
              "No se pudo quitar la planta de favoritos."
          );
        }

        /*
         * Se actualiza localmente.
         * Ya no hacemos otra petición después
         * de eliminar, evitando parpadeos.
         */
        setFavoritas(
          (favoritasActuales) =>
            favoritasActuales.filter(
              (planta) =>
                planta.id_planta !==
                idPlanta
            )
        );

        await Swal.fire({
          title:
            "Favorito eliminado",

          text:
            "La planta se quitó de tu colección.",

          icon: "success",

          confirmButtonText:
            "Aceptar",

          confirmButtonColor:
            "#315f4e",
        });
      } catch (
        errorCapturado: unknown
      ) {
        console.error(
          "Error al quitar favorito:",
          errorCapturado
        );

        await Swal.fire({
          title:
            "Ocurrió un problema",

          text:
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudo quitar la planta de favoritos.",

          icon: "error",

          confirmButtonText:
            "Aceptar",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setEliminando(null);
      }
    };

  /* ===================================================
     USUARIO SIN SESIÓN
  =================================================== */

  if (
    !idUsuario ||
    !token
  ) {
    return (
      <main className="favoritos-page">
        <section className="favoritos-hero">
          <div className="favoritos-hero-pattern" />

          <div className="favoritos-container favoritos-hero-content">
            <span className="favoritos-badge">
              <Heart size={15} />

              Tu colección
            </span>

            <h1 className="favoritos-title">
              Guarda tus plantas favoritas
            </h1>

            <p className="favoritos-subtitle">
              Inicia sesión para crear una
              colección personal y acceder
              rápidamente a las plantas que
              más te interesan.
            </p>
          </div>
        </section>

        <section className="favoritos-content-section">
          <div className="favoritos-container">
            <div className="favoritos-status-card">
              <div className="favoritos-status-icon">
                <HeartOff size={38} />
              </div>

              <h2>
                Necesitas iniciar sesión
              </h2>

              <p>
                Inicia sesión para consultar,
                guardar y administrar tus
                plantas favoritas.
              </p>

              <button
                type="button"
                className="favoritos-primary-button"
                onClick={() =>
                  navigate("/login")
                }
              >
                Ir a iniciar sesión

                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  /* ===================================================
     VISTA PRINCIPAL
  =================================================== */

  return (
    <main className="favoritos-page">
      {/* HERO */}

      <section className="favoritos-hero">
        <div className="favoritos-hero-pattern" />

        <div className="favoritos-hero-glow favoritos-hero-glow-one" />

        <div className="favoritos-hero-glow favoritos-hero-glow-two" />

        <div className="favoritos-container favoritos-hero-content">
          <span className="favoritos-badge">
            <Sparkles size={15} />

            Tu colección personal
          </span>

          <h1 className="favoritos-title">
            Tus plantas favoritas,
            siempre a la mano
          </h1>

          <p className="favoritos-subtitle">
            Consulta rápidamente las plantas
            que guardaste y vuelve a revisar
            sus datos, categorías y detalles
            cuando lo necesites.
          </p>

          <div className="favoritos-hero-points">
            <span>
              <Heart size={17} />

              Colección personal
            </span>

            <span>
              <Leaf size={17} />

              Información organizada
            </span>

            <span>
              <Sparkles size={17} />

              Acceso rápido
            </span>
          </div>
        </div>
      </section>

      {/* CONTENIDO */}

      <section className="favoritos-content-section">
        <div className="favoritos-container">
          <div className="favoritos-heading">
            <div>
              <span className="favoritos-section-label">
                Plantas guardadas
              </span>

              <h2>
                Mi colección
              </h2>

              <p>
                Explora las plantas que has
                marcado como favoritas dentro
                de Yolia.
              </p>
            </div>

            {!loading &&
              !error && (
                <div className="favoritos-count">
                  <strong>
                    {favoritas.length}
                  </strong>

                  <span>
                    {favoritas.length === 1
                      ? "favorita"
                      : "favoritas"}
                  </span>
                </div>
              )}
          </div>

          {/* CARGANDO */}

          {loading ? (
            <div className="favoritos-status-card">
              <LoaderCircle
                size={42}
                className="favoritos-spin"
              />

              <h2>
                Cargando favoritas
              </h2>

              <p>
                Espera un momento mientras
                consultamos tu colección.
              </p>
            </div>
          ) : error ? (
            /* ERROR */

            <div className="favoritos-status-card favoritos-status-error">
              <RefreshCw size={40} />

              <h2>
                Ocurrió un problema
              </h2>

              <p>{error}</p>

              <button
                type="button"
                className="favoritos-primary-button"
                onClick={() => {
                  void cargarFavoritos();
                }}
              >
                <RefreshCw size={17} />

                Intentar nuevamente
              </button>
            </div>
          ) : favoritas.length === 0 ? (
            /* VACÍO */

            <div className="favoritos-status-card">
              <div className="favoritos-status-icon">
                <HeartOff size={38} />
              </div>

              <h2>
                No tienes plantas guardadas
              </h2>

              <p>
                Explora el catálogo y agrega
                plantas para construir tu
                colección personal.
              </p>

              <button
                type="button"
                className="favoritos-primary-button"
                onClick={() =>
                  navigate("/catalogo")
                }
              >
                Explorar catálogo

                <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            /* GRID */

            <div className="favoritos-grid">
              {favoritas.map(
                (
                  planta,
                  index
                ) => (
                  <article
                    key={
                      planta.id_favorito ||
                      planta.id_planta
                    }
                    className={
                      `favorito-card ${
                        index === 0
                          ? "favorito-card-featured"
                          : ""
                      }`
                    }
                  >
                    <div className="favorito-image-wrap">
                      <img
                        src={obtenerRutaImagen(
                          planta.imagen_principal
                        )}
                        alt={
                          planta.nombre_comun
                        }
                        className="favorito-img"
                        loading="lazy"
                        onError={(evento) => {
                          evento.currentTarget.onerror =
                            null;

                          evento.currentTarget.src =
                            "/plantas/planta-default.jpg";
                        }}
                      />

                      <div className="favorito-image-overlay" />

                      <span className="favorito-category-badge">
                        {planta.categoria ||
                          "Sin categoría"}
                      </span>

                      <button
                        type="button"
                        className="favorito-heart-button"
                        aria-label={
                          `Quitar ${planta.nombre_comun} de favoritos`
                        }
                        disabled={
                          eliminando !== null
                        }
                        onClick={() => {
                          void quitarFavorito(
                            planta.id_planta
                          );
                        }}
                      >
                        {eliminando ===
                        planta.id_planta ? (
                          <LoaderCircle
                            size={19}
                            className="favoritos-spin"
                          />
                        ) : (
                          <Heart
                            size={20}
                            fill="currentColor"
                          />
                        )}
                      </button>
                    </div>

                    <div className="favorito-body">
                      <span className="favorito-mini-tag">
                        Planta medicinal
                      </span>

                      <h3>
                        {planta.nombre_comun}
                      </h3>

                      <p className="favorito-scientific">
                        {planta.nombre_cientifico}
                      </p>

                      <div className="favorito-meta">
                        <span>
                          <Leaf size={16} />

                          {planta.categoria ||
                            "Sin categoría"}
                        </span>
                      </div>

                      <div className="favorito-actions">
                        <button
                          type="button"
                          className="favorito-detail-button"
                          onClick={() =>
                            navigate(
                              `/planta/${planta.id_planta}`
                            )
                          }
                        >
                          Ver detalle

                          <ArrowRight size={17} />
                        </button>

                        <button
                          type="button"
                          className="favorito-remove-button"
                          disabled={
                            eliminando !== null
                          }
                          onClick={() => {
                            void quitarFavorito(
                              planta.id_planta
                            );
                          }}
                        >
                          {eliminando ===
                          planta.id_planta ? (
                            <LoaderCircle
                              size={17}
                              className="favoritos-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}

                          {eliminando ===
                          planta.id_planta
                            ? "Quitando..."
                            : "Quitar"}
                        </button>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA FINAL */}

      {!loading &&
        !error &&
        favoritas.length > 0 && (
          <section className="favoritos-final-section">
            <div className="favoritos-container">
              <div className="favoritos-final-card">
                <div>
                  <span className="favoritos-badge favoritos-badge-light">
                    <Leaf size={15} />

                    Sigue explorando
                  </span>

                  <h2>
                    Descubre más plantas para
                    tu colección
                  </h2>

                  <p>
                    Recorre el catálogo de
                    Yolia y guarda nuevas
                    plantas para consultarlas
                    después.
                  </p>
                </div>

                <button
                  type="button"
                  className="favoritos-final-button"
                  onClick={() =>
                    navigate("/catalogo")
                  }
                >
                  Explorar catálogo

                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </section>
        )}
    </main>
  );
}