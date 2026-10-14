import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Swal from "sweetalert2";
import {
  ClipboardCheck,
  Leaf,
  UserRoundCheck,
  Building2,
  CalendarDays,
  MessageSquareText,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock3,
  ListFilter,
  RefreshCw,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";
import "../../styles/admin.css";

type Revision = {
  id_revision: number;
  estado:
    | "pendiente"
    | "aprobada"
    | "rechazada";
  observaciones: string | null;
  fecha_revision: string;
  id_planta: number;
  nombre_comun: string;
  id_usuario: number;
  investigador: string;
  id_centro: number | null;
  centro: string | null;
};

type FiltroEstado =
  | "todas"
  | "pendiente"
  | "aprobada"
  | "rechazada";

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

const obtenerMensaje = (
  data: RespuestaApi,
  mensajePredeterminado: string
): string =>
  data.mensaje ||
  data.message ||
  mensajePredeterminado;

const leerRespuesta = async <T,>(
  respuesta: Response
): Promise<T> => {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
};

const escaparHtml = (
  valor: string
): string =>
  valor
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const formatearFecha = (
  fecha: string
): string => {
  const fechaConvertida = new Date(fecha);

  if (
    Number.isNaN(
      fechaConvertida.getTime()
    )
  ) {
    return "Fecha no disponible";
  }

  return fechaConvertida.toLocaleDateString(
    "es-MX",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  );
};

export default function AdminRevisiones() {
  const token = obtenerToken();

  const [revisiones, setRevisiones] =
    useState<Revision[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [busqueda, setBusqueda] =
    useState("");

  const [filtro, setFiltro] =
    useState<FiltroEstado>("todas");

  const cargarRevisiones =
    useCallback(async (): Promise<void> => {
      if (!token) {
        setLoading(false);

        await Swal.fire({
          title: "Sesión no disponible",
          text: "Inicia sesión nuevamente para continuar.",
          icon: "warning",
          confirmButtonColor: "#4c5f4e",
        });

        return;
      }

      try {
        setLoading(true);

        const respuesta = await fetch(
          `${API_URL}/api/revisiones`,
          {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data = await leerRespuesta<
          Revision[] | RespuestaApi
        >(respuesta);

        if (!respuesta.ok) {
          throw new Error(
            obtenerMensaje(
              data as RespuestaApi,
              "No se pudieron cargar las revisiones"
            )
          );
        }

        setRevisiones(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error: unknown) {
        const mensaje =
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las revisiones";

        await Swal.fire({
          title: "Ocurrió un problema",
          text: mensaje,
          icon: "error",
          confirmButtonColor: "#b85c50",
        });
      } finally {
        setLoading(false);
      }
    }, [token]);

  useEffect(() => {
    void cargarRevisiones();
  }, [cargarRevisiones]);

  const conteos = useMemo(() => {
    return {
      todas: revisiones.length,

      pendiente: revisiones.filter(
        (revision) =>
          revision.estado ===
          "pendiente"
      ).length,

      aprobada: revisiones.filter(
        (revision) =>
          revision.estado ===
          "aprobada"
      ).length,

      rechazada: revisiones.filter(
        (revision) =>
          revision.estado ===
          "rechazada"
      ).length,
    };
  }, [revisiones]);

  const revisionesFiltradas =
    useMemo(() => {
      const texto =
        busqueda
          .trim()
          .toLowerCase();

      return revisiones.filter(
        (revision) => {
          const coincideEstado =
            filtro === "todas" ||
            revision.estado ===
              filtro;

          const contenido = [
            revision.nombre_comun,
            revision.investigador,
            revision.centro ?? "",
            revision.observaciones ??
              "",
          ]
            .join(" ")
            .toLowerCase();

          const coincideBusqueda =
            !texto ||
            contenido.includes(texto);

          return (
            coincideEstado &&
            coincideBusqueda
          );
        }
      );
    }, [
      revisiones,
      filtro,
      busqueda,
    ]);

  const verDetalle = (
    revision: Revision
  ): void => {
    const nombrePlanta =
      escaparHtml(
        revision.nombre_comun
      );

    const investigador =
      escaparHtml(
        revision.investigador
      );

    const centro =
      escaparHtml(
        revision.centro ||
          "Sin centro asignado"
      );

    const observaciones =
      escaparHtml(
        revision.observaciones ||
          "Sin observaciones."
      );

    const estado =
      escaparHtml(revision.estado);

    void Swal.fire({
      title: nombrePlanta,

      html: `
        <div class="yolia-review-modal">
          <p>
            <strong>Estado:</strong>
            ${estado}
          </p>

          <p>
            <strong>Investigador:</strong>
            ${investigador}
          </p>

          <p>
            <strong>Centro:</strong>
            ${centro}
          </p>

          <p>
            <strong>Fecha:</strong>
            ${formatearFecha(
              revision.fecha_revision
            )}
          </p>

          <div class="yolia-review-observations">
            <strong>
              Observaciones:
            </strong>

            <p>
              ${observaciones}
            </p>
          </div>
        </div>
      `,

      confirmButtonText: "Cerrar",
      confirmButtonColor: "#4c5f4e",
      background: "#faf8f5",

      customClass: {
        popup: "yolia-modal",
      },
    });
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">
            Validación científica
          </span>

          <h1>Revisiones</h1>

          <p>
            Consulta el historial de
            aprobación, rechazo y
            observaciones hechas por los
            investigadores.
          </p>
        </div>

        <button
          type="button"
          className="admin-secondary-btn"
          onClick={() => {
            void cargarRevisiones();
          }}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={
              loading
                ? "admin-spin"
                : ""
            }
          />

          Actualizar
        </button>
      </section>

      <section className="admin-revision-summary">
        <SummaryCard
          icon={
            <ClipboardCheck />
          }
          label="Todas"
          value={conteos.todas}
        />

        <SummaryCard
          icon={<Clock3 />}
          label="Pendientes"
          value={
            conteos.pendiente
          }
        />

        <SummaryCard
          icon={
            <CheckCircle2 />
          }
          label="Aprobadas"
          value={conteos.aprobada}
        />

        <SummaryCard
          icon={<XCircle />}
          label="Rechazadas"
          value={
            conteos.rechazada
          }
        />
      </section>

      <section className="admin-revision-tools">
        <div className="admin-search-box">
          <Search size={18} />

          <input
            type="search"
            placeholder="Buscar por planta, investigador o centro..."
            value={busqueda}
            onChange={(evento) =>
              setBusqueda(
                evento.target.value
              )
            }
          />
        </div>

        <div className="admin-filter-tabs">
          <button
            type="button"
            className={
              filtro === "todas"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro("todas")
            }
          >
            <ListFilter size={16} />
            Todas
          </button>

          <button
            type="button"
            className={
              filtro ===
              "pendiente"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro(
                "pendiente"
              )
            }
          >
            Pendientes
          </button>

          <button
            type="button"
            className={
              filtro ===
              "aprobada"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro(
                "aprobada"
              )
            }
          >
            Aprobadas
          </button>

          <button
            type="button"
            className={
              filtro ===
              "rechazada"
                ? "active"
                : ""
            }
            onClick={() =>
              setFiltro(
                "rechazada"
              )
            }
          >
            Rechazadas
          </button>
        </div>
      </section>

      <section className="admin-dashboard-card">
        {loading ? (
          <div className="admin-empty-state">
            <RefreshCw
              size={28}
              className="admin-spin"
            />

            <p>
              Cargando revisiones...
            </p>
          </div>
        ) : revisionesFiltradas.length ===
          0 ? (
          <div className="admin-empty-state">
            <ClipboardCheck
              size={28}
            />

            <h3>
              No hay revisiones
            </h3>

            <p className="admin-muted">
              {busqueda ||
              filtro !== "todas"
                ? "No se encontraron revisiones con los filtros seleccionados."
                : "Todavía no existen revisiones registradas."}
            </p>
          </div>
        ) : (
          <div className="admin-revisiones-grid">
            {revisionesFiltradas.map(
              (revision) => (
                <article
                  key={
                    revision.id_revision
                  }
                  className="admin-revision-card"
                >
                  <div className="admin-revision-top">
                    <div className="admin-revision-icon">
                      <Leaf
                        size={24}
                      />
                    </div>

                    <span
                      className={`admin-status ${revision.estado}`}
                    >
                      {
                        revision.estado
                      }
                    </span>
                  </div>

                  <h3>
                    {
                      revision.nombre_comun
                    }
                  </h3>

                  <div className="admin-revision-meta">
                    <p>
                      <UserRoundCheck
                        size={16}
                      />

                      <span>
                        {
                          revision.investigador
                        }
                      </span>
                    </p>

                    <p>
                      <Building2
                        size={16}
                      />

                      <span>
                        {revision.centro ||
                          "Sin centro asignado"}
                      </span>
                    </p>

                    <p>
                      <CalendarDays
                        size={16}
                      />

                      <span>
                        {formatearFecha(
                          revision.fecha_revision
                        )}
                      </span>
                    </p>
                  </div>

                  <div className="admin-revision-observacion">
                    <MessageSquareText
                      size={16}
                    />

                    <p>
                      {revision.observaciones ||
                        "Sin observaciones."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="admin-review-detail-btn"
                    onClick={() =>
                      verDetalle(
                        revision
                      )
                    }
                  >
                    <Eye size={16} />
                    Ver revisión
                  </button>
                </article>
              )
            )}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <article className="admin-revision-summary-card">
      <div>{icon}</div>

      <span>{label}</span>

      <strong>{value}</strong>
    </article>
  );
}