import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  CheckCircle2,
  Grid2X2,
  Leaf,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import "../styles/categorias.css";

import AdBanner from "../components/AdBanner";

type Categoria = {
  id_categoria: number;
  nombre: string;
  descripcion: string | null;
};

type RespuestaError = {
  mensaje?: string;
  message?: string;
};

const API_URL =
  import.meta.env.VITE_API_URL;

const imagenesCategorias: Record<
  string,
  string
> = {
  Digestiva:
    "/categorias/digestivas.png",

  Calmante:
    "/categorias/calmantes.png",

  Cicatrizante:
    "/categorias/cicatrizantes.png",

  Respiratoria:
    "/categorias/respiratorias.png",

  Antiinflamatoria:
    "/categorias/antiinflamatorias.png",
};

const iconosCategorias: Record<
  string,
  string
> = {
  Digestiva: "🍵",
  Calmante: "🌙",
  Cicatrizante: "🌿",
  Respiratoria: "🌬️",
  Antiinflamatoria: "✨",
};

const leerRespuesta = async <T,>(
  respuesta: Response
): Promise<T> => {
  try {
    return (
      await respuesta.json()
    ) as T;
  } catch {
    return {} as T;
  }
};

export default function Categorias() {
  const navigate =
    useNavigate();

  const [
    categorias,
    setCategorias,
  ] =
    useState<Categoria[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const cargarCategorias =
    useCallback(
      async (): Promise<void> => {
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
              `${API_URL}/api/categorias`,
              {
                method: "GET",

                headers: {
                  Accept:
                    "application/json",

                  "ngrok-skip-browser-warning":
                    "true",
                },

                cache:
                  "no-store",
              }
            );

          const data =
            await leerRespuesta<
              Categoria[] |
              RespuestaError
            >(respuesta);

          if (
            !respuesta.ok
          ) {
            const respuestaError =
              data as RespuestaError;

            throw new Error(
              respuestaError.mensaje ||
                respuestaError.message ||
                "No se pudieron cargar las categorías."
            );
          }

          setCategorias(
            Array.isArray(data)
              ? data
              : []
          );
        } catch (
          errorCapturado:
            unknown
        ) {
          console.error(
            "Error al cargar categorías:",
            errorCapturado
          );

          setError(
            errorCapturado instanceof
              Error
              ? errorCapturado.message
              : "No se pudieron cargar las categorías."
          );
        } finally {
          setLoading(false);
        }
      },
      []
    );

  useEffect(() => {
    void cargarCategorias();
  }, [cargarCategorias]);

  const obtenerImagenCategoria = (
    nombre: string
  ): string => {
    return (
      imagenesCategorias[
        nombre
      ] ||
      "/categorias/categoria-default.png"
    );
  };

  const obtenerIconoCategoria = (
    nombre: string
  ): string => {
    return (
      iconosCategorias[nombre] ||
      "🌱"
    );
  };

  const abrirCategoria = (
    nombre: string
  ): void => {
    navigate(
      `/catalogo?categoria=${encodeURIComponent(
        nombre
      )}`
    );
  };

  const manejarTeclado = (
    evento:
      React.KeyboardEvent<HTMLElement>,
    nombre: string
  ): void => {
    if (
      evento.key === "Enter" ||
      evento.key === " "
    ) {
      evento.preventDefault();

      abrirCategoria(nombre);
    }
  };

  return (
    <main className="categorias-page">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="categorias-hero">
        <div className="categorias-hero-pattern" />

        <div className="categorias-hero-light categorias-hero-light-one" />

        <div className="categorias-hero-light categorias-hero-light-two" />

        <div className="categorias-container categorias-hero-content">
          <span className="categorias-badge">
            <Sparkles size={15} />

            Explora por grupos
          </span>

          <h1 className="categorias-title">
            Encuentra plantas según
            su categoría medicinal
          </h1>

          <p className="categorias-text">
            Navega de forma más visual
            y encuentra rápidamente
            plantas relacionadas con
            distintos usos
            tradicionales.
          </p>

          <div className="categorias-hero-features">
            <span>
              <Grid2X2 size={16} />

              Categorías organizadas
            </span>

            <span>
              <Search size={16} />

              Búsqueda más rápida
            </span>

            <span>
              <Leaf size={16} />

              Contenido medicinal
            </span>
          </div>
        </div>
      </section>

      {/* =================================================
          CONTENIDO
      ================================================= */}

      <section className="categorias-section">
        <div className="categorias-container">
          <div className="categorias-section-heading">
            <div>
              <span className="categorias-section-label">
                Catálogo organizado
              </span>

              <h2>
                Explora las categorías
                disponibles
              </h2>

              <p>
                Selecciona una categoría
                para abrir el catálogo
                con el filtro aplicado
                automáticamente.
              </p>
            </div>

            {!loading &&
              !error && (
                <div className="categorias-count">
                  <strong>
                    {
                      categorias.length
                    }
                  </strong>

                  <span>
                    categorías
                  </span>
                </div>
              )}
          </div>

          {/* CARGANDO */}

          {loading ? (
            <div className="categorias-status-card">
              <LoaderCircle
                size={42}
                className="categorias-spin"
              />

              <h3>
                Cargando categorías
              </h3>

              <p>
                Espera un momento
                mientras consultamos la
                base de datos.
              </p>
            </div>
          ) : error ? (
            /* ERROR */

            <div className="categorias-status-card categorias-status-card-error">
              <RefreshCw
                size={40}
              />

              <h3>
                Ocurrió un problema
              </h3>

              <p>
                {error}
              </p>

              <button
                type="button"
                className="categoria-button"
                onClick={() => {
                  void cargarCategorias();
                }}
              >
                <RefreshCw
                  size={17}
                />

                Intentar nuevamente
              </button>
            </div>
          ) : categorias.length ===
            0 ? (
            /* VACÍO */

            <div className="categorias-status-card">
              <Leaf
                size={42}
              />

              <h3>
                No hay categorías
                registradas
              </h3>

              <p>
                Cuando se registren
                categorías aparecerán
                en esta sección.
              </p>
            </div>
          ) : (
            /* GRID */

            <div className="categorias-grid">
              {categorias.map(
                (
                  categoria,
                  index
                ) => (
                  <article
                    key={
                      categoria.id_categoria
                    }
                    className={
                      `categoria-card ${
                        index === 0
                          ? "categoria-card-featured"
                          : ""
                      }`
                    }
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      abrirCategoria(
                        categoria.nombre
                      )
                    }
                    onKeyDown={(
                      evento
                    ) =>
                      manejarTeclado(
                        evento,
                        categoria.nombre
                      )
                    }
                  >
                    <div className="categoria-image-wrap">
                      <img
                        src={obtenerImagenCategoria(
                          categoria.nombre
                        )}
                        alt={`Categoría ${categoria.nombre}`}
                        className="categoria-image"
                        loading="lazy"
                        onError={(
                          evento
                        ) => {
                          evento.currentTarget.onerror =
                            null;

                          evento.currentTarget.src =
                            "/categorias/categoria-default.png";
                        }}
                      />

                      <div className="categoria-overlay" />

                      <div className="categoria-card-top">
                        <span className="categoria-icon">
                          {obtenerIconoCategoria(
                            categoria.nombre
                          )}
                        </span>

                        <span className="categoria-card-number">
                          {String(
                            index + 1
                          ).padStart(
                            2,
                            "0"
                          )}
                        </span>
                      </div>

                      <div className="categoria-arrow">
                        <ArrowRight
                          size={21}
                        />
                      </div>
                    </div>

                    <div className="categoria-content">
                      <span className="categoria-mini-tag">
                        Categoría medicinal
                      </span>

                      <h2 className="categoria-name">
                        {
                          categoria.nombre
                        }
                      </h2>

                      <p className="categoria-description">
                        {categoria.descripcion ||
                          "Consulta las plantas disponibles en esta categoría medicinal."}
                      </p>

                      <button
                        type="button"
                        className="categoria-button categoria-button-card"
                        onClick={(
                          evento
                        ) => {
                          evento.stopPropagation();

                          abrirCategoria(
                            categoria.nombre
                          );
                        }}
                      >
                        Explorar plantas

                        <ArrowRight
                          size={17}
                        />
                      </button>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* =================================================
          ANUNCIO
      ================================================= */}

      {!loading &&
        !error &&
        categorias.length >
          0 && (
          <AdBanner className="categorias-ad-banner" />
        )}

      {/* =================================================
          INFORMACIÓN EXTRA
      ================================================= */}

      <section className="categorias-extra">
        <div className="categorias-container">
          <div className="categorias-info-box">
            <div className="categorias-info-copy">
              <span className="categorias-badge alt">
                <ShieldCheck
                  size={15}
                />

                Consulta organizada
              </span>

              <h2 className="categorias-subtitle">
                Encuentra información
                sin perderte entre
                tantos resultados
              </h2>

              <p className="categorias-info-text">
                Las categorías permiten
                explorar las plantas
                según su uso tradicional,
                manteniendo la
                información ordenada,
                clara y fácil de
                consultar.
              </p>

              <button
                type="button"
                className="categorias-catalog-button"
                onClick={() =>
                  navigate(
                    "/catalogo"
                  )
                }
              >
                Ver catálogo completo

                <ArrowRight
                  size={17}
                />
              </button>
            </div>

            <div className="categorias-points">
              <div className="categorias-point">
                <CheckCircle2
                  size={19}
                />

                <div>
                  <strong>
                    Filtrado directo
                  </strong>

                  <span>
                    Cada categoría abre
                    el catálogo con el
                    filtro correspondiente.
                  </span>
                </div>
              </div>

              <div className="categorias-point">
                <CheckCircle2
                  size={19}
                />

                <div>
                  <strong>
                    Acceso visual
                  </strong>

                  <span>
                    Las imágenes ayudan a
                    identificar mejor cada
                    grupo.
                  </span>
                </div>
              </div>

              <div className="categorias-point">
                <CheckCircle2
                  size={19}
                />

                <div>
                  <strong>
                    Mejor organización
                  </strong>

                  <span>
                    El contenido se
                    presenta de forma más
                    clara y ordenada.
                  </span>
                </div>
              </div>

              <div className="categorias-point">
                <CheckCircle2
                  size={19}
                />

                <div>
                  <strong>
                    Crecimiento futuro
                  </strong>

                  <span>
                    La plataforma puede
                    incorporar nuevas
                    categorías fácilmente.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}