import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FlaskConical,
  History,
  Leaf,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import InvestigadorLayout from "../../layouts/InvestigadorLayouts";
import { API_URL } from "../../config/api";
import { obtenerToken } from "../../utils/auth";

import "../../styles/investigador-dashboard.css";

type Estadisticas = {
  pendientes: number;
  aprobadas: number;
  rechazadas: number;
  misRevisiones: number;
};

type Actividad = {
  id_revision: number;
  estado: "aprobada" | "rechazada";
  observaciones: string | null;
  fecha_revision: string;
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
};

type PlantaPendiente = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  imagen_principal: string | null;
  nivel_evidencia: string | null;
  categoria: string | null;
};

type DashboardRespuesta = {
  estadisticas: Estadisticas;
  actividadReciente: Actividad[];
  ultimasPendientes: PlantaPendiente[];
  mensaje?: string;
};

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

  if (rutaLimpia.startsWith("uploads/")) {
    return `${API_URL}/${rutaLimpia}`;
  }

  return `${API_URL}/uploads/${rutaLimpia}`;
};

const formatearFecha = (
  fecha: string
): string => {
  return new Intl.DateTimeFormat(
    "es-MX",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(new Date(fecha));
};

export default function InvestigadorInicio() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [datos, setDatos] =
    useState<DashboardRespuesta | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const nombre =
    localStorage.getItem("nombre") ||
    localStorage.getItem("nombre_usuario") ||
    "Investigador";

  const cargarDashboard =
    useCallback(async (): Promise<void> => {
      if (!token) {
        setError(
          "Tu sesión no es válida."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const respuesta = await fetch(
          `${API_URL}/api/investigador/dashboard`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data =
          (await respuesta.json()) as DashboardRespuesta;

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo cargar el dashboard."
          );
        }

        setDatos(data);
      } catch (errorCapturado) {
        setError(
          errorCapturado instanceof Error
            ? errorCapturado.message
            : "No se pudo cargar el dashboard."
        );
      } finally {
        setLoading(false);
      }
    }, [token]);

  useEffect(() => {
    void cargarDashboard();
  }, [cargarDashboard]);

  return (
    <InvestigadorLayout>
      <main className="invest-dashboard-page">
        <section className="invest-dashboard-hero">
          <div>
            <span className="invest-dashboard-badge">
              <ShieldCheck size={15} />
              Panel científico
            </span>

            <h1>
              Hola, {nombre}
            </h1>

            <p>
              Gestiona tus revisiones y valida
              la información científica de
              las plantas medicinales.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/investigador/revisiones"
                )
              }
            >
              Ver revisiones pendientes
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="invest-dashboard-hero-icon">
            <FlaskConical size={50} />
          </div>
        </section>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <section className="invest-dashboard-error">
            <XCircle size={35} />

            <h2>
              No se pudo cargar el panel
            </h2>

            <p>{error}</p>

            <button
              type="button"
              onClick={() => {
                void cargarDashboard();
              }}
            >
              <RefreshCw size={17} />
              Intentar de nuevo
            </button>
          </section>
        ) : datos ? (
          <>
            <section className="invest-dashboard-stats">
              <article>
                <div className="pending">
                  <Clock3 size={21} />
                </div>

                <span>
                  Pendientes
                </span>

                <strong>
                  {
                    datos.estadisticas
                      .pendientes
                  }
                </strong>

                <small>
                  Plantas por revisar
                </small>
              </article>

              <article>
                <div className="approved">
                  <CheckCircle2 size={21} />
                </div>

                <span>
                  Aprobadas
                </span>

                <strong>
                  {
                    datos.estadisticas
                      .aprobadas
                  }
                </strong>

                <small>
                  Revisiones aprobadas
                </small>
              </article>

              <article>
                <div className="rejected">
                  <XCircle size={21} />
                </div>

                <span>
                  Rechazadas
                </span>

                <strong>
                  {
                    datos.estadisticas
                      .rechazadas
                  }
                </strong>

                <small>
                  Revisiones rechazadas
                </small>
              </article>

              <article>
                <div className="total">
                  <History size={21} />
                </div>

                <span>
                  Mis revisiones
                </span>

                <strong>
                  {
                    datos.estadisticas
                      .misRevisiones
                  }
                </strong>

                <small>
                  Total realizadas
                </small>
              </article>
            </section>

            <section className="invest-dashboard-grid">
              <article className="invest-dashboard-panel">
                <div className="invest-dashboard-panel-header">
                  <div>
                    <span>
                      Seguimiento
                    </span>

                    <h2>
                      Actividad reciente
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/investigador/historial"
                      )
                    }
                  >
                    Ver historial
                    <ArrowRight size={15} />
                  </button>
                </div>

                {datos.actividadReciente
                  .length === 0 ? (
                  <div className="invest-dashboard-empty">
                    <History size={31} />

                    <h3>
                      Aún no hay actividad
                    </h3>

                    <p>
                      Tus revisiones aparecerán
                      aquí.
                    </p>
                  </div>
                ) : (
                  <div className="invest-dashboard-activity">
                    {datos.actividadReciente.map(
                      (actividad) => (
                        <div
                          key={
                            actividad.id_revision
                          }
                          className="invest-dashboard-activity-item"
                        >
                          <div
                            className={
                              actividad.estado
                            }
                          >
                            {actividad.estado ===
                            "aprobada" ? (
                              <CheckCircle2
                                size={18}
                              />
                            ) : (
                              <XCircle
                                size={18}
                              />
                            )}
                          </div>

                          <div>
                            <strong>
                              {
                                actividad.nombre_comun
                              }
                            </strong>

                            <span>
                              {
                                actividad.nombre_cientifico
                              }
                            </span>

                            <small>
                              {formatearFecha(
                                actividad.fecha_revision
                              )}
                            </small>
                          </div>

                          <span
                            className={`invest-dashboard-status ${actividad.estado}`}
                          >
                            {
                              actividad.estado
                            }
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </article>

              <article className="invest-dashboard-panel">
                <div className="invest-dashboard-panel-header">
                  <div>
                    <span>
                      Bandeja
                    </span>

                    <h2>
                      Últimas pendientes
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/investigador/revisiones"
                      )
                    }
                  >
                    Ver todas
                    <ArrowRight size={15} />
                  </button>
                </div>

                {datos.ultimasPendientes
                  .length === 0 ? (
                  <div className="invest-dashboard-empty">
                    <CheckCircle2 size={31} />

                    <h3>
                      Todo está revisado
                    </h3>

                    <p>
                      No hay plantas pendientes.
                    </p>
                  </div>
                ) : (
                  <div className="invest-dashboard-plants">
                    {datos.ultimasPendientes.map(
                      (planta) => {
                        const imagen =
                          obtenerImagen(
                            planta.imagen_principal
                          );

                        return (
                          <button
                            type="button"
                            key={
                              planta.id_planta
                            }
                            onClick={() =>
                              navigate(
                                "/investigador/revisiones"
                              )
                            }
                          >
                            <div className="invest-dashboard-plant-image">
                              {imagen ? (
                                <img
                                  src={imagen}
                                  alt={
                                    planta.nombre_comun
                                  }
                                />
                              ) : (
                                <Leaf
                                  size={21}
                                />
                              )}
                            </div>

                            <div>
                              <strong>
                                {
                                  planta.nombre_comun
                                }
                              </strong>

                              <span>
                                {
                                  planta.nombre_cientifico
                                }
                              </span>

                              <small>
                                {planta.categoria ||
                                  "Sin categoría"}
                              </small>
                            </div>

                            <ArrowRight
                              size={17}
                            />
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </article>
            </section>
          </>
        ) : null}
      </main>
    </InvestigadorLayout>
  );
}

function DashboardSkeleton() {
  return (
    <>
      <section className="invest-dashboard-stats">
        {Array.from({
          length: 4,
        }).map((_, indice) => (
          <article
            key={indice}
            className="invest-dashboard-skeleton"
          />
        ))}
      </section>

      <section className="invest-dashboard-grid">
        <article className="invest-dashboard-panel invest-dashboard-skeleton-panel" />
        <article className="invest-dashboard-panel invest-dashboard-skeleton-panel" />
      </section>
    </>
  );
}