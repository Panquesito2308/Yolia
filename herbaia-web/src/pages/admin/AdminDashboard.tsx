import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Leaf,
  CheckCircle2,
  Clock3,
  XCircle,
  FileText,
  Building2,
  UserRoundCheck,
  RefreshCw,
  AlertCircle,
  Activity,
  Database,
  Server,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";
import "../../styles/admin.css";

type EstadoRevision =
  | "aprobada"
  | "rechazada"
  | "pendiente";

type Revision = {
  id_revision: number;
  estado: EstadoRevision;
  observaciones: string | null;
  fecha_revision: string | null;
  planta: string;
  investigador: string;
  centro: string | null;
};

type DashboardData = {
  totalPlantas: number;
  aprobadas: number;
  pendientes: number;
  rechazadas: number;
  borradores: number;
  centros: number;
  investigadores: number;
  ultimasRevisiones: Revision[];
};

type RespuestaError = {
  mensaje?: string;
  message?: string;
};

type UsuarioLocal = {
  nombre?: string;
  email?: string;
  login?: string;
  rol?: string;
};

const DASHBOARD_INICIAL: DashboardData = {
  totalPlantas: 0,
  aprobadas: 0,
  pendientes: 0,
  rechazadas: 0,
  borradores: 0,
  centros: 0,
  investigadores: 0,
  ultimasRevisiones: [],
};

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
  data: RespuestaError,
  mensajePredeterminado: string
): string => {
  return (
    data.mensaje ||
    data.message ||
    mensajePredeterminado
  );
};

const normalizarNumero = (
  valor: unknown
): number => {
  const numero = Number(valor);

  return Number.isFinite(numero)
    ? numero
    : 0;
};

const normalizarEstado = (
  estado: string
): EstadoRevision => {
  if (
    estado === "aprobada" ||
    estado === "rechazada" ||
    estado === "pendiente"
  ) {
    return estado;
  }

  if (estado === "pendiente_revision") {
    return "pendiente";
  }

  return "pendiente";
};

const formatearFecha = (
  fecha: string | null
): string => {
  if (!fecha) {
    return "Sin fecha";
  }

  const fechaConvertida = new Date(fecha);

  if (
    Number.isNaN(
      fechaConvertida.getTime()
    )
  ) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat(
    "es-MX",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(fechaConvertida);
};

const obtenerTextoEstado = (
  estado: EstadoRevision
): string => {
  const textos: Record<
    EstadoRevision,
    string
  > = {
    aprobada: "Aprobada",
    rechazada: "Rechazada",
    pendiente: "Pendiente",
  };

  return textos[estado];
};

const obtenerSaludo = (): string => {
  const hora = new Date().getHours();

  if (hora < 12) {
    return "Buenos días";
  }

  if (hora < 19) {
    return "Buenas tardes";
  }

  return "Buenas noches";
};

const obtenerUsuarioLocal = (): UsuarioLocal => {
  try {
    return JSON.parse(
      localStorage.getItem("usuario") || "{}"
    ) as UsuarioLocal;
  } catch {
    return {};
  }
};

const obtenerPrimerNombre = (
  nombreCompleto?: string
): string => {
  const nombre = nombreCompleto?.trim();

  if (!nombre) {
    return "Administrador";
  }

  return nombre.split(/\s+/)[0];
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const usuario = useMemo(
    () => obtenerUsuarioLocal(),
    []
  );

  const primerNombre = useMemo(
    () => obtenerPrimerNombre(usuario.nombre),
    [usuario.nombre]
  );

  const saludo = useMemo(
    () => obtenerSaludo(),
    []
  );

  const [data, setData] =
    useState<DashboardData>(
      DASHBOARD_INICIAL
    );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const cargarDashboard =
    useCallback(async (): Promise<void> => {
      if (!token) {
        setLoading(false);
        setError(
          "No se encontró una sesión activa."
        );

        await Swal.fire({
          title: "Sesión no disponible",
          text: "Inicia sesión nuevamente para acceder al panel.",
          icon: "warning",
          confirmButtonColor: "#355f4d",
        });

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const respuesta = await fetch(
          `${API_URL}/api/admin/dashboard`,
          {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const resultado =
          await leerRespuesta<
            DashboardData & RespuestaError
          >(respuesta);

        if (!respuesta.ok) {
          throw new Error(
            obtenerMensajeError(
              resultado,
              "No se pudo cargar el dashboard."
            )
          );
        }

        const revisiones =
          Array.isArray(
            resultado.ultimasRevisiones
          )
            ? resultado.ultimasRevisiones.map(
                (revision) => ({
                  id_revision:
                    normalizarNumero(
                      revision.id_revision
                    ),

                  estado:
                    normalizarEstado(
                      revision.estado
                    ),

                  observaciones:
                    revision.observaciones ??
                    null,

                  fecha_revision:
                    revision.fecha_revision ??
                    null,

                  planta:
                    revision.planta ||
                    "Planta sin nombre",

                  investigador:
                    revision.investigador ||
                    "Investigador no disponible",

                  centro:
                    revision.centro ||
                    null,
                })
              )
            : [];

        setData({
          totalPlantas:
            normalizarNumero(
              resultado.totalPlantas
            ),

          aprobadas:
            normalizarNumero(
              resultado.aprobadas
            ),

          pendientes:
            normalizarNumero(
              resultado.pendientes
            ),

          rechazadas:
            normalizarNumero(
              resultado.rechazadas
            ),

          borradores:
            normalizarNumero(
              resultado.borradores
            ),

          centros:
            normalizarNumero(
              resultado.centros
            ),

          investigadores:
            normalizarNumero(
              resultado.investigadores
            ),

          ultimasRevisiones:
            revisiones,
        });
      } catch (errorCapturado: unknown) {
        const mensaje =
          errorCapturado instanceof Error
            ? errorCapturado.message
            : "No se pudo cargar el dashboard.";

        setError(mensaje);

        await Swal.fire({
          title: "Error al cargar",
          text: mensaje,
          icon: "error",
          confirmButtonColor: "#b85c50",
        });
      } finally {
        setLoading(false);
      }
    }, [token]);

  useEffect(() => {
    void cargarDashboard();
  }, [cargarDashboard]);

  return (
    <AdminLayout>
      <div className="yolia-dashboard">
        <section className="yolia-welcome-panel">
          <div className="yolia-welcome-decoration yolia-welcome-decoration-one" />
          <div className="yolia-welcome-decoration yolia-welcome-decoration-two" />

          <div className="yolia-welcome-content">
            <span className="yolia-welcome-kicker">
              <Sparkles size={15} />
              Panel administrativo
            </span>

            <h1>
              {saludo}, {primerNombre}
            </h1>

            <p>
              Supervisa las plantas medicinales,
              revisiones científicas y usuarios
              registrados en Yolia.
            </p>

            <div className="yolia-welcome-summary">
              <div>
                <span>Pendientes</span>
                <strong>{data.pendientes}</strong>
              </div>

              <div>
                <span>Aprobadas</span>
                <strong>{data.aprobadas}</strong>
              </div>

              <div>
                <span>Investigadores</span>
                <strong>{data.investigadores}</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="yolia-refresh-button"
            disabled={loading}
            onClick={() => {
              void cargarDashboard();
            }}
          >
            <RefreshCw
              size={18}
              className={
                loading
                  ? "admin-spin"
                  : ""
              }
            />

            {loading
              ? "Actualizando..."
              : "Actualizar datos"}
          </button>
        </section>

        {loading ? (
          <DashboardLoading />
        ) : error ? (
          <DashboardError
            message={error}
            onRetry={() => {
              void cargarDashboard();
            }}
          />
        ) : (
          <>
            <section className="yolia-section-heading">
              <div>
                <span>Resumen general</span>
                <h2>Estado de Yolia</h2>
              </div>

              <p>
                Información actual del contenido
                y los participantes del sistema.
              </p>
            </section>

            <section className="yolia-main-stats">
              <StatCard
                variant="plants"
                icon={<Leaf size={22} />}
                label="Plantas registradas"
                value={data.totalPlantas}
                description="Registros dentro del sistema"
              />

              <StatCard
                variant="approved"
                icon={
                  <CheckCircle2 size={22} />
                }
                label="Plantas aprobadas"
                value={data.aprobadas}
                description="Disponibles en el catálogo"
              />

              <StatCard
                variant="pending"
                icon={<Clock3 size={22} />}
                label="Pendientes"
                value={data.pendientes}
                description="Esperando revisión científica"
              />

              <StatCard
                variant="rejected"
                icon={<XCircle size={22} />}
                label="Rechazadas"
                value={data.rechazadas}
                description="Necesitan correcciones"
              />
            </section>

            <section className="yolia-secondary-stats">
              <CompactStatCard
                icon={<FileText size={21} />}
                label="Borradores"
                value={data.borradores}
                description="Sin enviar a revisión"
              />

              <CompactStatCard
                icon={<Building2 size={21} />}
                label="Centros"
                value={data.centros}
                description="Instituciones registradas"
              />

              <CompactStatCard
                icon={
                  <UserRoundCheck size={21} />
                }
                label="Investigadores"
                value={data.investigadores}
                description="Usuarios investigadores"
              />
            </section>

            <section className="yolia-dashboard-content-grid">
              <article className="yolia-reviews-panel">
                <div className="yolia-panel-heading">
                  <div>
                    <span>Actividad reciente</span>
                    <h2>Últimas revisiones</h2>
                    <p>
                      Cambios recientes en el
                      proceso de validación.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="yolia-text-button"
                    onClick={() => {
                      navigate(
                        "/admin/revisiones"
                      );
                    }}
                  >
                    Ver todas
                    <ArrowRight size={16} />
                  </button>
                </div>

                {!data.ultimasRevisiones
                  .length ? (
                  <div className="yolia-empty-state">
                    <div className="yolia-empty-icon">
                      <FileText size={27} />
                    </div>

                    <h3>
                      No hay revisiones recientes
                    </h3>

                    <p>
                      Las validaciones científicas
                      aparecerán en este espacio.
                    </p>
                  </div>
                ) : (
                  <div className="yolia-review-list">
                    {data.ultimasRevisiones.map(
                      (revision) => (
                        <article
                          key={
                            revision.id_revision
                          }
                          className="yolia-review-row"
                        >
                          <div className="yolia-review-plant-icon">
                            <Leaf size={19} />
                          </div>

                          <div className="yolia-review-information">
                            <div className="yolia-review-title-row">
                              <h3>
                                {revision.planta}
                              </h3>

                              <span
                                className={`yolia-review-status ${revision.estado}`}
                              >
                                {obtenerTextoEstado(
                                  revision.estado
                                )}
                              </span>
                            </div>

                            <p>
                              Revisada por{" "}
                              <strong>
                                {
                                  revision.investigador
                                }
                              </strong>
                            </p>

                            <div className="yolia-review-meta">
                              <span>
                                <Building2
                                  size={13}
                                />
                                {revision.centro ||
                                  "Sin centro asignado"}
                              </span>

                              <span>
                                <Clock3 size={13} />
                                {formatearFecha(
                                  revision.fecha_revision
                                )}
                              </span>
                            </div>
                          </div>
                        </article>
                      )
                    )}
                  </div>
                )}
              </article>

              <aside className="yolia-system-panel">
                <div className="yolia-panel-heading">
                  <div>
                    <span>Sistema</span>
                    <h2>Estado del servicio</h2>
                    <p>
                      Conexiones principales de
                      la plataforma.
                    </p>
                  </div>
                </div>

                <div className="yolia-system-list">
                  <SystemStatus
                    icon={<Activity size={18} />}
                    label="API de Yolia"
                    description="Servicio disponible"
                  />

                  <SystemStatus
                    icon={<Database size={18} />}
                    label="Base de datos"
                    description="Conexión estable"
                  />

                  <SystemStatus
                    icon={<Server size={18} />}
                    label="Servidor"
                    description="Funcionando correctamente"
                  />
                </div>

                <div className="yolia-system-note">
                  <div>
                    <Leaf size={18} />
                  </div>

                  <p>
                    Los datos del dashboard se
                    obtienen directamente desde
                    la API administrativa.
                  </p>
                </div>
              </aside>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: number;
  description: string;
  variant:
    | "plants"
    | "approved"
    | "pending"
    | "rejected";
};

function StatCard({
  icon,
  label,
  value,
  description,
  variant,
}: StatCardProps) {
  return (
    <article
      className={`yolia-stat-card ${variant}`}
    >
      <div className="yolia-stat-card-top">
        <div className="yolia-stat-icon">
          {icon}
        </div>

        <span className="yolia-stat-indicator">
          Actual
        </span>
      </div>

      <div className="yolia-stat-card-content">
        <strong>{value}</strong>
        <h3>{label}</h3>
        <p>{description}</p>
      </div>
    </article>
  );
}

type CompactStatCardProps = {
  icon: ReactNode;
  label: string;
  value: number;
  description: string;
};

function CompactStatCard({
  icon,
  label,
  value,
  description,
}: CompactStatCardProps) {
  return (
    <article className="yolia-compact-stat-card">
      <div className="yolia-compact-stat-icon">
        {icon}
      </div>

      <div className="yolia-compact-stat-content">
        <span>{label}</span>
        <strong>{value}</strong>
        <p>{description}</p>
      </div>
    </article>
  );
}

type SystemStatusProps = {
  icon: ReactNode;
  label: string;
  description: string;
};

function SystemStatus({
  icon,
  label,
  description,
}: SystemStatusProps) {
  return (
    <div className="yolia-system-item">
      <div className="yolia-system-item-icon">
        {icon}
      </div>

      <div>
        <strong>{label}</strong>
        <span>{description}</span>
      </div>

      <span className="yolia-system-online">
        En línea
      </span>
    </div>
  );
}

type DashboardErrorProps = {
  message: string;
  onRetry: () => void;
};

function DashboardError({
  message,
  onRetry,
}: DashboardErrorProps) {
  return (
    <section className="yolia-feedback-card">
      <div className="yolia-feedback-icon error">
        <AlertCircle size={30} />
      </div>

      <h2>No se pudo cargar el dashboard</h2>
      <p>{message}</p>

      <button
        type="button"
        className="yolia-primary-button"
        onClick={onRetry}
      >
        <RefreshCw size={17} />
        Reintentar
      </button>
    </section>
  );
}

function DashboardLoading() {
  return (
    <section className="yolia-dashboard-loading">
      <div className="yolia-loading-card" />
      <div className="yolia-loading-card" />
      <div className="yolia-loading-card" />
      <div className="yolia-loading-card" />
    </section>
  );
}