import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Swal from "sweetalert2";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  FileSearch,
  FlaskConical,
  ImageOff,
  Leaf,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  X,
  XCircle,
} from "lucide-react";

import "../../styles/investigador.css";

import {
  obtenerToken,
} from "../../utils/auth";

import {
  API_URL,
} from "../../config/api";

import InvestigadorLayout from "../../layouts/InvestigadorLayouts";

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

type DecisionRevision =
  | "aprobada"
  | "rechazada";

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

const INTERVALO_ACTUALIZACION =
  15_000;

const obtenerMensajeError = (
  error: unknown,
  mensajePredeterminado: string
): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return mensajePredeterminado;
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

export default function Revisiones() {
  const token = obtenerToken();

  const [
    plantas,
    setPlantas,
  ] = useState<PlantaRevision[]>([]);

  const [
    loading,
    setLoading,
  ] = useState<boolean>(true);

  const [
    error,
    setError,
  ] = useState<string>("");

  const [
    busqueda,
    setBusqueda,
  ] = useState<string>("");

  const [
    procesandoId,
    setProcesandoId,
  ] = useState<number | null>(null);

  const cargarPendientes =
    useCallback(
      async (
        mostrarCarga = true,
        mostrarError = true
      ): Promise<void> => {
        if (!token) {
          if (mostrarError) {
            setError(
              "Tu sesión no es válida. Inicia sesión nuevamente."
            );
          }

          if (mostrarCarga) {
            setLoading(false);
          }

          return;
        }

        try {
          if (mostrarCarga) {
            setLoading(true);
          }

          if (mostrarError) {
            setError("");
          }

          const respuesta =
            await fetch(
              `${API_URL}/api/investigador/revisiones`,
              {
                method: "GET",

                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },

                cache: "no-store",
              }
            );

          const data =
            await leerRespuesta<
              PlantaRevision[] |
              RespuestaApi
            >(respuesta);

          if (!respuesta.ok) {
            const respuestaError =
              data as RespuestaApi;

            throw new Error(
              respuestaError.mensaje ||
                respuestaError.message ||
                "No se pudieron cargar las revisiones."
            );
          }

          setPlantas(
            Array.isArray(data)
              ? data
              : []
          );

          setError("");
        } catch (
          errorCapturado: unknown
        ) {
          console.error(
            "Error al cargar revisiones:",
            errorCapturado
          );

          if (mostrarError) {
            setError(
              obtenerMensajeError(
                errorCapturado,
                "No se pudieron cargar las revisiones."
              )
            );
          }
        } finally {
          if (mostrarCarga) {
            setLoading(false);
          }
        }
      },
      [token]
    );

  useEffect(() => {
    void cargarPendientes(
      true,
      true
    );

    const intervalo =
      window.setInterval(() => {
        void cargarPendientes(
          false,
          false
        );
      }, INTERVALO_ACTUALIZACION);

    return () => {
      window.clearInterval(
        intervalo
      );
    };
  }, [cargarPendientes]);

  const plantasFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      if (!texto) {
        return plantas;
      }

      return plantas.filter(
        (planta) => {
          return [
            planta.nombre_comun,
            planta.nombre_cientifico,
            planta.familia_botanica,
            planta.categoria,
            planta.nivel_evidencia,
          ].some((valor) =>
            valor
              ?.toLowerCase()
              .includes(texto)
          );
        }
      );
    }, [
      busqueda,
      plantas,
    ]);

  const obtenerImagen = (
    imagen: string | null
  ): string => {
    if (!imagen) {
      return "";
    }

    if (
      imagen.startsWith(
        "http://"
      ) ||
      imagen.startsWith(
        "https://"
      )
    ) {
      return imagen;
    }

    const rutaLimpia =
      imagen.replace(
        /^\/+/,
        ""
      );

    if (
      rutaLimpia.startsWith(
        "uploads/"
      )
    ) {
      return `${API_URL}/${rutaLimpia}`;
    }

    return `${API_URL}/uploads/${rutaLimpia}`;
  };

  const mostrarDetalle = async (
    planta: PlantaRevision
  ): Promise<void> => {
    const imagen =
      obtenerImagen(
        planta.imagen_principal
      );

    await Swal.fire({
      width: 760,
      showConfirmButton: false,
      showCloseButton: true,

      customClass: {
        popup:
          "invest-detail-modal",
      },

      html: `
        <div class="invest-modal-content">
          ${
            imagen
              ? `
                <img
                  src="${imagen}"
                  alt="${planta.nombre_comun}"
                  class="invest-modal-image"
                />
              `
              : `
                <div class="invest-modal-no-image">
                  Sin imagen disponible
                </div>
              `
          }

          <div class="invest-modal-header">
            <span>
              ${
                planta.categoria ||
                "Sin categoría"
              }
            </span>

            <strong>
              ${
                planta.nivel_evidencia ||
                "Tradicional"
              }
            </strong>
          </div>

          <h2>
            ${planta.nombre_comun}
          </h2>

          <p class="invest-modal-scientific">
            ${planta.nombre_cientifico}
          </p>

          <div class="invest-modal-data">
            ${
              planta.familia_botanica
                ? `
                  <section>
                    <h3>
                      Familia botánica
                    </h3>

                    <p>
                      ${planta.familia_botanica}
                    </p>
                  </section>
                `
                : ""
            }

            ${
              planta.descripcion
                ? `
                  <section>
                    <h3>
                      Descripción
                    </h3>

                    <p>
                      ${planta.descripcion}
                    </p>
                  </section>
                `
                : ""
            }

            ${
              planta.indicaciones
                ? `
                  <section>
                    <h3>
                      Uso tradicional
                    </h3>

                    <p>
                      ${planta.indicaciones}
                    </p>
                  </section>
                `
                : ""
            }

            ${
              planta.beneficios
                ? `
                  <section>
                    <h3>
                      Beneficios
                    </h3>

                    <p>
                      ${planta.beneficios}
                    </p>
                  </section>
                `
                : ""
            }
          </div>
        </div>
      `,
    });
  };

  const revisar = async (
    idPlanta: number,
    decision: DecisionRevision
  ): Promise<void> => {
    const esAprobacion =
      decision === "aprobada";

    const resultado =
      await Swal.fire({
        title: esAprobacion
          ? "Aprobar planta"
          : "Rechazar planta",

        text: esAprobacion
          ? "Confirma que la información es adecuada para su publicación."
          : "Indica por qué la planta necesita correcciones.",

        input: "textarea",

        inputLabel:
          "Observaciones",

        inputPlaceholder:
          esAprobacion
            ? "Agrega una nota de aprobación..."
            : "Explica el motivo del rechazo...",

        inputAttributes: {
          "aria-label":
            "Observaciones de la revisión",

          maxlength:
            "1000",
        },

        showCancelButton:
          true,

        confirmButtonText:
          esAprobacion
            ? "Aprobar planta"
            : "Rechazar planta",

        cancelButtonText:
          "Cancelar",

        confirmButtonColor:
          esAprobacion
            ? "#315f4e"
            : "#b6534c",

        cancelButtonColor:
          "#7b8580",

        reverseButtons:
          true,

        customClass: {
          popup:
            "invest-swal-popup",

          confirmButton:
            "invest-swal-confirm",

          cancelButton:
            "invest-swal-cancel",
        },

        preConfirm: (
          valor
        ) => {
          const observaciones =
            String(
              valor || ""
            ).trim();

          if (
            !esAprobacion &&
            observaciones.length <
              10
          ) {
            Swal.showValidationMessage(
              "Explica el motivo del rechazo con al menos 10 caracteres."
            );

            return false;
          }

          return observaciones;
        },
      });

    if (
      !resultado.isConfirmed
    ) {
      return;
    }

    if (!token) {
      await Swal.fire({
        title:
          "Sesión no válida",

        text:
          "Inicia sesión nuevamente.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    try {
      setProcesandoId(
        idPlanta
      );

      const respuesta =
        await fetch(
          `${API_URL}/api/investigador/revisiones/${idPlanta}`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body:
              JSON.stringify({
                decision,

                observaciones:
                  resultado.value ||
                  "",
              }),
          }
        );

      const data =
        await leerRespuesta<RespuestaApi>(
          respuesta
        );

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            data.message ||
            "No se pudo registrar la revisión."
        );
      }

      setPlantas(
        (actuales) =>
          actuales.filter(
            (planta) =>
              planta.id_planta !==
              idPlanta
          )
      );

      await Swal.fire({
        toast: true,

        position:
          "top-end",

        title:
          esAprobacion
            ? "Planta aprobada"
            : "Planta rechazada",

        text:
          data.mensaje ||
          "La revisión fue registrada correctamente.",

        icon:
          "success",

        showConfirmButton:
          false,

        timer:
          2600,

        timerProgressBar:
          true,
      });

      /*
       * Sincroniza la lista con el backend
       * después de registrar la revisión.
       */
      await cargarPendientes(
        false,
        false
      );
    } catch (
      errorCapturado: unknown
    ) {
      await Swal.fire({
        title:
          "No se pudo registrar la revisión",

        text:
          obtenerMensajeError(
            errorCapturado,
            "Ocurrió un problema al registrar la revisión."
          ),

        icon:
          "error",

        confirmButtonColor:
          "#b6534c",
      });
    } finally {
      setProcesandoId(
        null
      );
    }
  };

  return (
    <InvestigadorLayout>
      <main className="invest-page">
        <section className="invest-hero">
          <div className="invest-hero-decoration invest-decoration-one" />

          <div className="invest-hero-decoration invest-decoration-two" />

          <div className="invest-hero-content">
            <span className="invest-badge">
              <ShieldCheck
                size={15}
              />

              Panel del investigador
            </span>

            <h1>
              Revisión científica de plantas
            </h1>

            <p>
              Evalúa la información enviada por
              administración antes de que sea
              publicada y utilizada en las
              recomendaciones de Yolia.
            </p>

            <div className="invest-hero-summary">
              <div>
                <Clock3
                  size={18}
                />

                <span>
                  Pendientes

                  <strong>
                    {plantas.length}
                  </strong>
                </span>
              </div>

              <div>
                <FlaskConical
                  size={18}
                />

                <span>
                  Proceso

                  <strong>
                    Validación científica
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="invest-refresh-button"
            disabled={loading}
            onClick={() => {
              void cargarPendientes(
                true,
                true
              );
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

        <section className="invest-toolbar">
          <div>
            <span>
              Bandeja de revisión
            </span>

            <h2>
              Plantas pendientes
            </h2>

            <p>
              Revisa cuidadosamente cada ficha
              antes de aprobarla o rechazarla.
            </p>
          </div>

          <div className="invest-search-box">
            <Search size={18} />

            <input
              type="search"
              value={busqueda}
              onChange={(
                evento
              ) =>
                setBusqueda(
                  evento.target
                    .value
                )
              }
              placeholder="Buscar planta, categoría o familia..."
              aria-label="Buscar plantas pendientes"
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
        </section>

        {loading ? (
          <RevisionesSkeleton />
        ) : error ? (
          <section className="invest-feedback error">
            <div>
              <AlertCircle
                size={32}
              />
            </div>

            <h3>
              No se pudieron cargar las
              revisiones
            </h3>

            <p>
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                void cargarPendientes(
                  true,
                  true
                );
              }}
            >
              <RefreshCw
                size={17}
              />

              Intentar nuevamente
            </button>
          </section>
        ) : plantas.length ===
          0 ? (
          <section className="invest-feedback success">
            <div>
              <CheckCircle2
                size={34}
              />
            </div>

            <h3>
              No hay plantas pendientes
            </h3>

            <p>
              Todas las plantas enviadas han sido
              revisadas. Las nuevas solicitudes
              aparecerán aquí automáticamente.
            </p>
          </section>
        ) : plantasFiltradas.length ===
          0 ? (
          <section className="invest-feedback">
            <div>
              <FileSearch
                size={34}
              />
            </div>

            <h3>
              No encontramos resultados
            </h3>

            <p>
              No hay plantas que coincidan con
              “{busqueda}”.
            </p>

            <button
              type="button"
              onClick={() =>
                setBusqueda("")
              }
            >
              Limpiar búsqueda
            </button>
          </section>
        ) : (
          <>
            <div className="invest-results-row">
              <span>
                Mostrando{" "}

                <strong>
                  {
                    plantasFiltradas.length
                  }
                </strong>{" "}

                de{" "}

                <strong>
                  {plantas.length}
                </strong>{" "}

                plantas
              </span>
            </div>

            <section className="invest-grid">
              {plantasFiltradas.map(
                (planta) => {
                  const imagen =
                    obtenerImagen(
                      planta.imagen_principal
                    );

                  const procesando =
                    procesandoId ===
                    planta.id_planta;

                  return (
                    <article
                      key={
                        planta.id_planta
                      }
                      className="invest-card"
                    >
                      <div className="invest-image-container">
                        {imagen ? (
                          <img
                            src={imagen}
                            alt={
                              planta.nombre_comun
                            }
                            className="invest-img"
                          />
                        ) : (
                          <div className="invest-image-placeholder">
                            <ImageOff
                              size={31}
                            />

                            <span>
                              Sin imagen
                            </span>
                          </div>
                        )}

                        <span className="invest-pending-label">
                          <Clock3
                            size={13}
                          />

                          Pendiente
                        </span>
                      </div>

                      <div className="invest-body">
                        <div className="invest-top">
                          <span>
                            <Tag
                              size={13}
                            />

                            {planta.categoria ||
                              "Sin categoría"}
                          </span>

                          <strong>
                            {planta.nivel_evidencia ||
                              "Tradicional"}
                          </strong>
                        </div>

                        <div className="invest-title">
                          <div className="invest-title-icon">
                            <Leaf
                              size={18}
                            />
                          </div>

                          <div>
                            <h2>
                              {
                                planta.nombre_comun
                              }
                            </h2>

                            <p className="invest-scientific">
                              {
                                planta.nombre_cientifico
                              }
                            </p>
                          </div>
                        </div>

                        <div className="invest-information">
                          {planta.familia_botanica && (
                            <div>
                              <span>
                                Familia
                              </span>

                              <p>
                                {
                                  planta.familia_botanica
                                }
                              </p>
                            </div>
                          )}

                          {planta.descripcion && (
                            <div>
                              <span>
                                Descripción
                              </span>

                              <p className="invest-clamped-text">
                                {
                                  planta.descripcion
                                }
                              </p>
                            </div>
                          )}

                          {planta.indicaciones && (
                            <div>
                              <span>
                                Uso tradicional
                              </span>

                              <p className="invest-clamped-text">
                                {
                                  planta.indicaciones
                                }
                              </p>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          className="invest-detail-button"
                          onClick={() => {
                            void mostrarDetalle(
                              planta
                            );
                          }}
                        >
                          <Eye
                            size={16}
                          />

                          Ver información completa
                        </button>

                        <div className="invest-actions">
                          <button
                            type="button"
                            className="approve"
                            disabled={
                              procesando
                            }
                            onClick={() => {
                              void revisar(
                                planta.id_planta,
                                "aprobada"
                              );
                            }}
                          >
                            {procesando ? (
                              <RefreshCw
                                size={17}
                                className="invest-spin"
                              />
                            ) : (
                              <Check
                                size={17}
                              />
                            )}

                            Aprobar
                          </button>

                          <button
                            type="button"
                            className="reject"
                            disabled={
                              procesando
                            }
                            onClick={() => {
                              void revisar(
                                planta.id_planta,
                                "rechazada"
                              );
                            }}
                          >
                            <XCircle
                              size={17}
                            />

                            Rechazar
                          </button>
                        </div>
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

function RevisionesSkeleton() {
  return (
    <section className="invest-grid">
      {Array.from({
        length: 6,
      }).map(
        (
          _,
          indice
        ) => (
          <article
            key={indice}
            className="invest-card invest-skeleton-card"
          >
            <div className="invest-skeleton-image" />

            <div className="invest-body">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </article>
        )
      )}
    </section>
  );
}