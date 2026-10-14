import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import Swal from "sweetalert2";

import "../styles/catalogo.css";

import { API_URL } from "../config/api";

import {
  obtenerToken,
  obtenerUsuarioSesion,
} from "../utils/auth";

import EmptyState from "../ui/EmptyState";
import ErrorState from "../ui/ErrorState";
import SkeletonGrid from "../skeletons/SkeletonGrid";
import AdBanner from "../components/AdBanner";

/* =====================================================
   TIPOS
===================================================== */

type Planta = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string;
  imagen_principal: string | null;
};

type FavoritoApi = {
  id_planta: number;
};

/* =====================================================
   TOAST
===================================================== */

const mostrarToast = (
  icono:
    | "success"
    | "error"
    | "info"
    | "warning",
  mensaje: string
): void => {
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

/* =====================================================
   COMPONENTE
===================================================== */

export default function Catalogo() {
  const [
    plantasData,
    setPlantasData,
  ] = useState<Planta[]>([]);

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    categoriaActiva,
    setCategoriaActiva,
  ] = useState("Todas");

  const [
    favoritos,
    setFavoritos,
  ] = useState<number[]>([]);

  const [
    favoritoProcesando,
    setFavoritoProcesando,
  ] =
    useState<number | null>(
      null
    );

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");

  const navigate =
    useNavigate();

  const [
    searchParams,
    setSearchParams,
  ] =
    useSearchParams();

  const usuario =
    obtenerUsuarioSesion();

  const token =
    obtenerToken();

  /* ===================================================
     CARGAR PLANTAS
  =================================================== */

  const cargarPlantas =
    useCallback(
      async (): Promise<void> => {
        try {
          setCargando(true);
          setError("");

          const urlPlantas =
            `${API_URL}/api/plantas`;

          const respuesta =
            await fetch(
              urlPlantas,
              {
                method: "GET",

                headers: {
                  Accept:
                    "application/json",

                  "ngrok-skip-browser-warning":
                    "true",
                },

                cache: "no-store",
              }
            );

          const contentType =
            respuesta.headers.get(
              "content-type"
            );

          if (
            !respuesta.ok
          ) {
            throw new Error(
              `No se pudieron cargar las plantas. Código ${respuesta.status}`
            );
          }

          if (
            !contentType?.includes(
              "application/json"
            )
          ) {
            throw new Error(
              "El servidor no devolvió una respuesta JSON válida."
            );
          }

          const data =
            (await respuesta.json()) as Planta[];

          if (
            !Array.isArray(data)
          ) {
            throw new Error(
              "La respuesta de plantas no es una lista válida."
            );
          }

          setPlantasData(data);
        } catch (err) {
          console.error(
            "Error al cargar plantas:",
            err
          );

          const mensaje =
            err instanceof Error
              ? err.message
              : "Ocurrió un error desconocido al cargar las plantas.";

          setError(mensaje);
          setPlantasData([]);
        } finally {
          setCargando(false);
        }
      },
      []
    );

  /* ===================================================
     CARGAR FAVORITOS
  =================================================== */

  const recargarFavoritos =
    useCallback(
      async (): Promise<void> => {
        if (
          !usuario ||
          !token
        ) {
          setFavoritos([]);
          return;
        }

        try {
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
              }
            );

          if (
            !respuesta.ok
          ) {
            console.error(
              "No se pudieron cargar los favoritos:",
              respuesta.status
            );

            return;
          }

          const data =
            (await respuesta.json()) as FavoritoApi[];

          setFavoritos(
            Array.isArray(data)
              ? data.map(
                  (item) =>
                    Number(
                      item.id_planta
                    )
                )
              : []
          );
        } catch (err) {
          console.error(
            "Error al recargar favoritos:",
            err
          );
        }
      },
      [
        usuario,
        token,
      ]
    );

  /* ===================================================
     EFECTOS
  =================================================== */

  useEffect(() => {
    const categoriaUrl =
      searchParams.get(
        "categoria"
      );

    setCategoriaActiva(
      categoriaUrl ||
        "Todas"
    );
  }, [searchParams]);

  useEffect(() => {
    void cargarPlantas();
  }, [cargarPlantas]);

  useEffect(() => {
    void recargarFavoritos();
  }, [recargarFavoritos]);

  /* ===================================================
     CATEGORÍAS
  =================================================== */

  const categorias =
    useMemo(
      (): string[] => {
        const categoriasUnicas =
          [
            ...new Set(
              plantasData
                .map(
                  (planta) =>
                    planta.categoria
                )
                .filter(
                  (
                    categoria
                  ): categoria is string =>
                    Boolean(
                      categoria
                    )
                )
            ),
          ];

        return [
          "Todas",
          ...categoriasUnicas,
        ];
      },
      [plantasData]
    );

  /* ===================================================
     FILTRADO
  =================================================== */

  const plantasFiltradas =
    useMemo(
      (): Planta[] => {
        const textoBusqueda =
          busqueda
            .trim()
            .toLowerCase();

        return plantasData.filter(
          (planta) => {
            const nombreComun =
              planta.nombre_comun
                ?.toLowerCase() ||
              "";

            const nombreCientifico =
              planta.nombre_cientifico
                ?.toLowerCase() ||
              "";

            const categoria =
              planta.categoria
                ?.toLowerCase() ||
              "";

            const coincideBusqueda =
              nombreComun.includes(
                textoBusqueda
              ) ||
              nombreCientifico.includes(
                textoBusqueda
              ) ||
              categoria.includes(
                textoBusqueda
              );

            const coincideCategoria =
              categoriaActiva ===
                "Todas" ||
              planta.categoria ===
                categoriaActiva;

            return (
              coincideBusqueda &&
              coincideCategoria
            );
          }
        );
      },
      [
        plantasData,
        busqueda,
        categoriaActiva,
      ]
    );

  /* ===================================================
     CAMBIAR CATEGORÍA
  =================================================== */

  const cambiarCategoria = (
    categoria: string
  ): void => {
    setCategoriaActiva(
      categoria
    );

    if (
      categoria === "Todas"
    ) {
      setSearchParams({});
      return;
    }

    setSearchParams({
      categoria,
    });
  };

  /* ===================================================
     FAVORITOS
  =================================================== */

  const manejarFavorito =
    async (
      idPlanta: number
    ): Promise<void> => {
      if (
        !usuario ||
        !token
      ) {
        const resultado =
          await Swal.fire({
            title:
              "Inicia sesión",

            text:
              "Necesitas iniciar sesión para guardar plantas favoritas.",

            icon: "info",

            showCancelButton: true,

            confirmButtonText:
              "Ir al login",

            cancelButtonText:
              "Cancelar",

            confirmButtonColor:
              "#2f6f4f",

            cancelButtonColor:
              "#b85c50",

            reverseButtons: true,
          });

        if (
          resultado.isConfirmed
        ) {
          navigate("/login");
        }

        return;
      }

      if (
        favoritoProcesando !==
        null
      ) {
        return;
      }

      try {
        setFavoritoProcesando(
          idPlanta
        );

        const yaEsFavorito =
          favoritos.includes(
            idPlanta
          );

        if (yaEsFavorito) {
          const resultado =
            await Swal.fire({
              title:
                "¿Quitar de favoritos?",

              text:
                "Esta planta dejará de aparecer en tu lista de favoritas.",

              icon: "warning",

              showCancelButton: true,

              confirmButtonText:
                "Sí, quitar",

              cancelButtonText:
                "Cancelar",

              confirmButtonColor:
                "#2f6f4f",

              cancelButtonColor:
                "#d62828",

              reverseButtons: true,
            });

          if (
            !resultado.isConfirmed
          ) {
            return;
          }

          const respuesta =
            await fetch(
              `${API_URL}/api/favoritos/${idPlanta}`,
              {
                method:
                  "DELETE",

                headers: {
                  Authorization:
                    `Bearer ${token}`,

                  "ngrok-skip-browser-warning":
                    "true",
                },
              }
            );

          if (
            !respuesta.ok
          ) {
            throw new Error(
              `No se pudo eliminar el favorito. Código ${respuesta.status}`
            );
          }

          setFavoritos(
            (
              favoritosActuales
            ) =>
              favoritosActuales.filter(
                (id) =>
                  id !==
                  idPlanta
              )
          );

          mostrarToast(
            "success",
            "La planta se quitó de tus favoritos"
          );

          return;
        }

        const respuesta =
          await fetch(
            `${API_URL}/api/favoritos`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,

                "ngrok-skip-browser-warning":
                  "true",
              },

              body: JSON.stringify({
                id_planta:
                  idPlanta,
              }),
            }
          );

        if (
          !respuesta.ok
        ) {
          throw new Error(
            `No se pudo guardar el favorito. Código ${respuesta.status}`
          );
        }

        setFavoritos(
          (
            favoritosActuales
          ) => [
            ...favoritosActuales,
            idPlanta,
          ]
        );

        mostrarToast(
          "success",
          "Planta agregada a favoritos"
        );
      } catch (err) {
        console.error(
          "Error al actualizar favoritos:",
          err
        );

        await Swal.fire({
          title:
            "Ocurrió un problema",

          text:
            "No se pudo actualizar la lista de favoritos.",

          icon: "error",

          confirmButtonText:
            "Aceptar",

          confirmButtonColor:
            "#d62828",
        });

        await recargarFavoritos();
      } finally {
        setFavoritoProcesando(
          null
        );
      }
    };

  /* ===================================================
     IMÁGENES
  =================================================== */

  const obtenerRutaImagen = (
    nombreImagen:
      | string
      | null
  ): string => {
    if (!nombreImagen) {
      return "/placeholder-planta.svg";
    }

    if (
      nombreImagen.startsWith(
        "http://"
      ) ||
      nombreImagen.startsWith(
        "https://"
      )
    ) {
      return nombreImagen;
    }

    return (
      `${API_URL}/uploads/` +
      encodeURIComponent(
        nombreImagen
      )
    );
  };

  /* ===================================================
     CARGANDO
  =================================================== */

  if (cargando) {
    return (
      <main className="catalogo-page">
        <div className="catalogo-container">
          <div className="catalogo-header">
            <span className="catalogo-eyebrow">
              Yolia
            </span>

            <h1 className="catalogo-title">
              Catálogo de plantas
              medicinales
            </h1>

            <p className="catalogo-subtitle">
              Estamos preparando la
              información de las plantas.
            </p>
          </div>

          <SkeletonGrid
            cantidad={6}
          />
        </div>
      </main>
    );
  }

  /* ===================================================
     ERROR
  =================================================== */

  if (error) {
    return (
      <main className="catalogo-page">
        <div className="catalogo-container">
          <ErrorState
            titulo="No se pudo cargar el catálogo"
            descripcion={
              error
            }
            onRetry={
              cargarPlantas
            }
          />
        </div>
      </main>
    );
  }

  /* ===================================================
     VISTA
  =================================================== */

  return (
    <main className="catalogo-page">
      <div className="catalogo-container">
        {/* ENCABEZADO */}

        <header className="catalogo-header">
          <span className="catalogo-eyebrow">
            Explora Yolia
          </span>

          <h1 className="catalogo-title">
            Catálogo de plantas
            medicinales
          </h1>

          <p className="catalogo-subtitle">
            Explora distintas plantas,
            filtra por categoría y
            consulta su información.
          </p>

          {/* BUSCADOR */}

          <div className="catalogo-topbar">
            <div className="catalogo-search-wrap">
              <span
                className="catalogo-search-icon"
                aria-hidden="true"
              >
                ⌕
              </span>

              <input
                type="search"
                placeholder="Buscar por nombre, nombre científico o categoría..."
                value={
                  busqueda
                }
                onChange={(
                  event
                ) =>
                  setBusqueda(
                    event.target
                      .value
                  )
                }
                className="catalogo-search"
                aria-label="Buscar plantas medicinales"
              />
            </div>

            <div className="catalogo-results">
              <strong>
                {
                  plantasFiltradas.length
                }
              </strong>

              <span>
                resultados
              </span>
            </div>
          </div>

          {/* FILTROS */}

          <div className="catalogo-filters">
            {categorias.map(
              (
                categoria
              ) => (
                <button
                  type="button"
                  key={
                    categoria
                  }
                  onClick={() =>
                    cambiarCategoria(
                      categoria
                    )
                  }
                  className={
                    `catalogo-filter-btn ${
                      categoriaActiva ===
                      categoria
                        ? "active"
                        : ""
                    }`
                  }
                >
                  {categoria}
                </button>
              )
            )}
          </div>
        </header>

        {/* ANUNCIO */}

        <AdBanner className="catalogo-ad-banner" />

        {/* SIN RESULTADOS */}

        {plantasFiltradas.length ===
        0 ? (
          <EmptyState
            titulo="No encontramos plantas"
            descripcion="Prueba cambiando el texto de búsqueda o seleccionando otra categoría."
          />
        ) : (
          /* GRID */

          <section className="catalogo-grid">
            {plantasFiltradas.map(
              (planta) => {
                const esFavorito =
                  favoritos.includes(
                    planta.id_planta
                  );

                const estaProcesando =
                  favoritoProcesando ===
                  planta.id_planta;

                return (
                  <article
                    key={
                      planta.id_planta
                    }
                    className="planta-card"
                  >
                    {/* IMAGEN */}

                    <div className="planta-image-wrap">
                      <img
                        src={obtenerRutaImagen(
                          planta.imagen_principal
                        )}
                        alt={
                          planta.nombre_comun
                        }
                        className="planta-image"
                        loading="lazy"
                        onError={(
                          event
                        ) => {
                          event.currentTarget.onerror =
                            null;

                          event.currentTarget.src =
                            "/placeholder-planta.svg";
                        }}
                      />

                      <div className="planta-image-gradient" />

                      <span className="planta-category-badge">
                        {
                          planta.categoria ||
                          "Sin categoría"
                        }
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          void manejarFavorito(
                            planta.id_planta
                          )
                        }
                        className={
                          `planta-favorite-btn ${
                            esFavorito
                              ? "active"
                              : ""
                          }`
                        }
                        disabled={
                          estaProcesando
                        }
                        aria-label={
                          esFavorito
                            ? `Quitar ${planta.nombre_comun} de favoritos`
                            : `Agregar ${planta.nombre_comun} a favoritos`
                        }
                      >
                        {estaProcesando
                          ? "..."
                          : esFavorito
                            ? "♥"
                            : "♡"}
                      </button>
                    </div>

                    {/* CONTENIDO */}

                    <div className="planta-body">
                      <div className="planta-heading">
                        <span className="planta-card-label">
                          Planta medicinal
                        </span>

                        <h3 className="planta-name">
                          {
                            planta.nombre_comun
                          }
                        </h3>

                        <p className="planta-scientific">
                          {
                            planta.nombre_cientifico
                          }
                        </p>
                      </div>

                      <div className="planta-info-row">
                        <span>
                          Categoría
                        </span>

                        <strong>
                          {
                            planta.categoria ||
                            "No especificada"
                          }
                        </strong>
                      </div>

                      {/* ACCIONES */}

                      <div className="planta-actions">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(
                              `/planta/${planta.id_planta}`
                            )
                          }
                          className="btn-detail"
                        >
                          Ver detalle
                          <span
                            aria-hidden="true"
                          >
                            →
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void manejarFavorito(
                              planta.id_planta
                            )
                          }
                          className={
                            `btn-save ${
                              esFavorito
                                ? "active"
                                : ""
                            }`
                          }
                          disabled={
                            estaProcesando
                          }
                        >
                          {estaProcesando
                            ? "Procesando..."
                            : esFavorito
                              ? "Guardada"
                              : "Guardar"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }
            )}
          </section>
        )}
      </div>
    </main>
  );
}