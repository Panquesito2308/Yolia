import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Swal from "sweetalert2";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileSearch,
  Filter,
  History,
  ImageOff,
  Leaf,
  RefreshCw,
  Search,
  Tag,
  X,
  XCircle,
} from "lucide-react";

import InvestigadorLayout from "../../layouts/InvestigadorLayouts";
import "../../styles/investigador.css";
import "../../styles/investigador-historial.css";
import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";

type EstadoRevision = "aprobada" | "rechazada";

type RevisionHistorial = {
  id_revision: number;
  id_planta: number;
  id_investigador: number;
  id_centro: number | null;
  estado: EstadoRevision;
  observaciones: string | null;
  fecha_revision: string;

  nombre_comun: string;
  nombre_cientifico: string;
  familia_botanica: string | null;
  descripcion: string | null;
  indicaciones: string | null;
  beneficios: string | null;
  nivel_evidencia: string | null;
  imagen_principal: string | null;
  estado_revision: string;

  centro_investigacion: string | null;
  categoria: string | null;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

type FiltroEstado = "todas" | EstadoRevision;

const leerRespuesta = async <T,>(
  respuesta: Response
): Promise<T> => {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
};

const obtenerMensajeError = (
  error: unknown,
  mensajePredeterminado: string
): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return mensajePredeterminado;
};

const formatearFecha = (
  fecha: string
): string => {
  const fechaConvertida = new Date(fecha);

  if (
    Number.isNaN(fechaConvertida.getTime())
  ) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat(
    "es-MX",
    {
      dateStyle: "long",
      timeStyle: "short",
    }
  ).format(fechaConvertida);
};

export default function Historial() {
  const token = obtenerToken();

  const [revisiones, setRevisiones] =
    useState<RevisionHistorial[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [busqueda, setBusqueda] =
    useState("");

  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>("todas");

  const cargarHistorial =
    useCallback(async (): Promise<void> => {
      if (!token) {
        setError(
          "Tu sesión no es válida. Inicia sesión nuevamente."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const respuesta = await fetch(
          `${API_URL}/api/investigador/historial`,
          {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data = await leerRespuesta<
          RevisionHistorial[] | RespuestaApi
        >(respuesta);

        if (!respuesta.ok) {
          const respuestaError =
            data as RespuestaApi;

          throw new Error(
            respuestaError.mensaje ||
              respuestaError.message ||
              "No se pudo cargar el historial."
          );
        }

        setRevisiones(
          Array.isArray(data) ? data : []
        );
      } catch (errorCapturado: unknown) {
        setError(
          obtenerMensajeError(
            errorCapturado,
            "No se pudo cargar el historial."
          )
        );
      } finally {
        setLoading(false);
      }
    }, [token]);

  useEffect(() => {
    void cargarHistorial();
  }, [cargarHistorial]);

  const resumen = useMemo(() => {
    const aprobadas = revisiones.filter(
      (revision) =>
        revision.estado === "aprobada"
    ).length;

    const rechazadas = revisiones.filter(
      (revision) =>
        revision.estado === "rechazada"
    ).length;

    return {
      total: revisiones.length,
      aprobadas,
      rechazadas,
    };
  }, [revisiones]);

  const historialFiltrado = useMemo(() => {
    const texto =
      busqueda.trim().toLowerCase();

    return revisiones.filter((revision) => {
      const coincideEstado =
        filtroEstado === "todas" ||
        revision.estado === filtroEstado;

      const coincideBusqueda =
        !texto ||
        [
          revision.nombre_comun,
          revision.nombre_cientifico,
          revision.familia_botanica,
          revision.categoria,
          revision.centro_investigacion,
          revision.observaciones,
          revision.nivel_evidencia,
        ].some((valor) =>
          valor
            ?.toLowerCase()
            .includes(texto)
        );

      return (
        coincideEstado &&
        coincideBusqueda
      );
    });
  }, [
    busqueda,
    filtroEstado,
    revisiones,
  ]);

  const obtenerImagen = (
    imagen: string | null
  ): string => {
    if (!imagen) {
      return "";
    }

    if (
      imagen.startsWith("http://") ||
      imagen.startsWith("https://")
    ) {
      return imagen;
    }

    const rutaLimpia = imagen.replace(
      /^\/+/,
      ""
    );

    if (
      rutaLimpia.startsWith("uploads/")
    ) {
      return `${API_URL}/${rutaLimpia}`;
    }

    return `${API_URL}/uploads/${rutaLimpia}`;
  };

  const mostrarDetalle = async (
    revision: RevisionHistorial
  ): Promise<void> => {
    const imagen = obtenerImagen(
      revision.imagen_principal
    );

    const estadoTexto =
      revision.estado === "aprobada"
        ? "Aprobada"
        : "Rechazada";

    await Swal.fire({
      width: 780,
      showConfirmButton: false,
      showCloseButton: true,
      customClass: {
        popup: "invest-detail-modal",
      },
      html: `
        <div class="invest-modal-content">
          ${
            imagen
              ? `
                <img
                  src="${imagen}"
                  alt="${revision.nombre_comun}"
                  class="invest-modal-image"
                />
              `
              : `
                <div class="invest-modal-no-image">
                  Sin imagen disponible
                </div>
              `
          }

          <div class="history-modal-status ${revision.estado}">
            ${estadoTexto}
          </div>

          <div class="invest-modal-header">
            <span>
              ${
                revision.categoria ||
                "Sin categoría"
              }
            </span>

            <strong>
              ${
                revision.nivel_evidencia ||
                "Tradicional"
              }
            </strong>
          </div>

          <h2>${revision.nombre_comun}</h2>

          <p class="invest-modal-scientific">
            ${revision.nombre_cientifico}
          </p>

          <div class="invest-modal-data">
            <section>
              <h3>Fecha de revisión</h3>
              <p>
                ${formatearFecha(
                  revision.fecha_revision
                )}
              </p>
            </section>

            ${
              revision.centro_investigacion
                ? `
                  <section>
                    <h3>Centro de investigación</h3>
                    <p>
                      ${revision.centro_investigacion}
                    </p>
                  </section>
                `
                : ""
            }

            ${
              revision.familia_botanica
                ? `
                  <section>
                    <h3>Familia botánica</h3>
                    <p>
                      ${revision.familia_botanica}
                    </p>
                  </section>
                `
                : ""
            }

            <section>
              <h3>Observaciones</h3>
              <p>
                ${
                  revision.observaciones ||
                  "Sin observaciones registradas."
                }
              </p>
            </section>

            ${
              revision.descripcion
                ? `
                  <section>
                    <h3>Descripción</h3>
                    <p>${revision.descripcion}</p>
                  </section>
                `
                : ""
            }

            ${
              revision.indicaciones
                ? `
                  <section>
                    <h3>Uso tradicional</h3>
                    <p>${revision.indicaciones}</p>
                  </section>
                `
                : ""
            }

            ${
              revision.beneficios
                ? `
                  <section>
                    <h3>Beneficios</h3>
                    <p>${revision.beneficios}</p>
                  </section>
                `
                : ""
            }
          </div>
        </div>
      `,
    });
  };

  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado("todas");
  };

  return (
    <InvestigadorLayout>
      <main className="invest-page">
          <section className="invest-hero history-hero">
            <div>
            <span className="invest-badge">
              <History size={15} />
              Historial del investigador
            </span>

            <h1>
              Historial de revisiones
            </h1>

            <p>
              Consulta todas las plantas que
              has aprobado o rechazado y revisa
              las observaciones registradas.
            </p>
          </div>

          <button
            type="button"
            className="invest-refresh-button"
            disabled={loading}
            onClick={() => {
              void cargarHistorial();
            }}
          >
            <RefreshCw
              size={18}
              className={
                loading
                  ? "invest-spin"
                  : ""
              }
            />

            {loading
              ? "Actualizando..."
              : "Actualizar"}
          </button>
        </section>

        <section className="history-stats">
          <article>
            <div className="history-stat-icon total">
              <History size={22} />
            </div>

            <div>
              <span>Total de revisiones</span>
              <strong>{resumen.total}</strong>
            </div>
          </article>

          <article>
            <div className="history-stat-icon approved">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <span>Aprobadas</span>
              <strong>{resumen.aprobadas}</strong>
            </div>
          </article>

          <article>
            <div className="history-stat-icon rejected">
              <XCircle size={22} />
            </div>

            <div>
              <span>Rechazadas</span>
              <strong>{resumen.rechazadas}</strong>
            </div>
          </article>
        </section>

        <section className="history-toolbar">
          <div className="invest-search-box">
            <Search size={18} />

            <input
              type="search"
              value={busqueda}
              onChange={(evento) =>
                setBusqueda(
                  evento.target.value
                )
              }
              placeholder="Buscar planta, categoría, centro u observación..."
              aria-label="Buscar en el historial"
            />

            {busqueda && (
              <button
                type="button"
                onClick={() =>
                  setBusqueda("")
                }
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="history-filter">
            <Filter size={17} />

            <select
              value={filtroEstado}
              onChange={(evento) =>
                setFiltroEstado(
                  evento.target
                    .value as FiltroEstado
                )
              }
              aria-label="Filtrar por estado"
            >
              <option value="todas">
                Todas
              </option>

              <option value="aprobada">
                Aprobadas
              </option>

              <option value="rechazada">
                Rechazadas
              </option>
            </select>
          </div>

          {(busqueda ||
            filtroEstado !== "todas") && (
            <button
              type="button"
              className="history-clear-button"
              onClick={limpiarFiltros}
            >
              <X size={16} />
              Limpiar filtros
            </button>
          )}
        </section>

        {loading ? (
          <HistorialSkeleton />
        ) : error ? (
          <section className="invest-feedback error">
            <div>
              <AlertCircle size={32} />
            </div>

            <h3>
              No se pudo cargar el historial
            </h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={() => {
                void cargarHistorial();
              }}
            >
              <RefreshCw size={17} />
              Intentar nuevamente
            </button>
          </section>
        ) : revisiones.length === 0 ? (
          <section className="invest-feedback">
            <div>
              <History size={34} />
            </div>

            <h3>
              Aún no tienes revisiones
            </h3>

            <p>
              Cuando apruebes o rechaces una
              planta, aparecerá en este
              historial.
            </p>
          </section>
        ) : historialFiltrado.length === 0 ? (
          <section className="invest-feedback">
            <div>
              <FileSearch size={34} />
            </div>

            <h3>
              No encontramos resultados
            </h3>

            <p>
              No hay revisiones que coincidan
              con los filtros seleccionados.
            </p>

            <button
              type="button"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          </section>
        ) : (
          <>
            <div className="invest-results-row">
              <span>
                Mostrando{" "}
                <strong>
                  {
                    historialFiltrado.length
                  }
                </strong>{" "}
                de{" "}
                <strong>
                  {revisiones.length}
                </strong>{" "}
                revisiones
              </span>
            </div>

            <section className="history-list">
              {historialFiltrado.map(
                (revision) => {
                  const imagen =
                    obtenerImagen(
                      revision.imagen_principal
                    );

                  const aprobada =
                    revision.estado ===
                    "aprobada";

                  return (
                    <article
                      key={
                        revision.id_revision
                      }
                      className="history-card"
                    >
                      <div className="history-card-image">
                        {imagen ? (
                          <img
                            src={imagen}
                            alt={
                              revision.nombre_comun
                            }
                          />
                        ) : (
                          <div className="history-image-placeholder">
                            <ImageOff size={27} />
                            <span>Sin imagen</span>
                          </div>
                        )}
                      </div>

                      <div className="history-card-content">
                        <div className="history-card-top">
                          <span
                            className={`history-status ${
                              aprobada
                                ? "approved"
                                : "rejected"
                            }`}
                          >
                            {aprobada ? (
                              <CheckCircle2
                                size={15}
                              />
                            ) : (
                              <XCircle
                                size={15}
                              />
                            )}

                            {aprobada
                              ? "Aprobada"
                              : "Rechazada"}
                          </span>

                          <span className="history-date">
                            <CalendarDays
                              size={15}
                            />

                            {formatearFecha(
                              revision.fecha_revision
                            )}
                          </span>
                        </div>

                        <div className="history-card-title">
                          <div className="invest-title-icon">
                            <Leaf size={18} />
                          </div>

                          <div>
                            <h2>
                              {
                                revision.nombre_comun
                              }
                            </h2>

                            <p>
                              {
                                revision.nombre_cientifico
                              }
                            </p>
                          </div>
                        </div>

                        <div className="history-tags">
                          <span>
                            <Tag size={13} />
                            {revision.categoria ||
                              "Sin categoría"}
                          </span>

                          <span>
                            {revision.nivel_evidencia ||
                              "Tradicional"}
                          </span>
                        </div>

                        <div className="history-observation">
                          <span>Observaciones</span>

                          <p>
                            {revision.observaciones ||
                              "Sin observaciones registradas."}
                          </p>
                        </div>

                        {revision.centro_investigacion && (
                          <p className="history-center">
                            Centro:{" "}
                            <strong>
                              {
                                revision.centro_investigacion
                              }
                            </strong>
                          </p>
                        )}

                        <button
                          type="button"
                          className="invest-detail-button"
                          onClick={() => {
                            void mostrarDetalle(
                              revision
                            );
                          }}
                        >
                          <Eye size={16} />
                          Ver información completa
                        </button>
                      </div>
                    </article>
                  );
                }
              )}
            </section>
          </>
        )}
      </main>
    </InvestigadorLayout>
  );
}

function HistorialSkeleton() {
  return (
    <section className="history-list">
      {Array.from({
        length: 5,
      }).map((_, indice) => (
        <article
          key={indice}
          className="history-card history-skeleton"
        >
          <div className="history-skeleton-image" />

          <div className="history-card-content">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </article>
      ))}
    </section>
  );
}