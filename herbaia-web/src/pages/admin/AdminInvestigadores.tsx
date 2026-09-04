import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Mail,
  Phone,
  RefreshCw,
  Search,
  UserRoundCheck,
  UsersRound,
  X,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";

type Investigador = {
  id_usuario: number;
  nombre: string;
  email: string;
  telefono: string | null;
  rol: string;
  id_centro: number | null;
  centro: string | null;
};

type Centro = {
  id_centro: number;
  nombre: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

type FiltroCentro =
  | "todos"
  | "asignados"
  | "sin_centro";

async function leerRespuesta<T>(
  respuesta: Response
): Promise<T> {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
}

function obtenerMensajeApi(
  data: RespuestaApi,
  mensajePredeterminado: string
): string {
  return (
    data.mensaje ||
    data.message ||
    mensajePredeterminado
  );
}

function normalizarTexto(
  texto: string
): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerIniciales(
  nombre: string
): string {
  const partes = nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return "I";
  }

  if (partes.length === 1) {
    return partes[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${partes[0][0]}${
    partes[partes.length - 1][0]
  }`.toUpperCase();
}

export default function AdminInvestigadores() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [
    investigadores,
    setInvestigadores,
  ] = useState<Investigador[]>([]);

  const [centros, setCentros] =
    useState<Centro[]>([]);

  const [busqueda, setBusqueda] =
    useState("");

  const [
    filtroCentro,
    setFiltroCentro,
  ] = useState<FiltroCentro>("todos");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    actualizandoId,
    setActualizandoId,
  ] = useState<number | null>(null);

  const cargarDatos =
    useCallback(async (): Promise<void> => {
      if (!token) {
        navigate("/login", {
          replace: true,
        });

        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          resInvestigadores,
          resCentros,
        ] = await Promise.all([
          fetch(
            `${API_URL}/api/admin/investigadores`,
            {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          ),

          fetch(
            `${API_URL}/api/centros`,
            {
              method: "GET",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          ),
        ]);

        const dataInvestigadores =
          await leerRespuesta<
            Investigador[] | RespuestaApi
          >(resInvestigadores);

        const dataCentros =
          await leerRespuesta<
            Centro[] | RespuestaApi
          >(resCentros);

        if (
          resInvestigadores.status ===
            401 ||
          resInvestigadores.status ===
            403
        ) {
          navigate("/login", {
            replace: true,
          });

          return;
        }

        if (
          resCentros.status === 401 ||
          resCentros.status === 403
        ) {
          navigate("/login", {
            replace: true,
          });

          return;
        }

        if (!resInvestigadores.ok) {
          throw new Error(
            obtenerMensajeApi(
              dataInvestigadores as RespuestaApi,
              "No se pudieron cargar los investigadores."
            )
          );
        }

        if (!resCentros.ok) {
          throw new Error(
            obtenerMensajeApi(
              dataCentros as RespuestaApi,
              "No se pudieron cargar los centros de investigación."
            )
          );
        }

        setInvestigadores(
          Array.isArray(
            dataInvestigadores
          )
            ? dataInvestigadores.map(
                (investigador) => ({
                  ...investigador,

                  nombre:
                    investigador.nombre ||
                    "Investigador sin nombre",

                  email:
                    investigador.email ||
                    "Sin correo registrado",

                  telefono:
                    investigador.telefono ||
                    null,

                  id_centro:
                    investigador.id_centro ??
                    null,

                  centro:
                    investigador.centro ||
                    null,
                })
              )
            : []
        );

        setCentros(
          Array.isArray(dataCentros)
            ? dataCentros
            : []
        );
      } catch (
        errorCapturado: unknown
      ) {
        const mensaje =
          errorCapturado instanceof Error
            ? errorCapturado.message
            : "No se pudieron cargar los datos.";

        setError(mensaje);
      } finally {
        setLoading(false);
      }
    }, [navigate, token]);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const conteos = useMemo(() => {
    const asignados =
      investigadores.filter(
        (investigador) =>
          investigador.id_centro !== null
      ).length;

    return {
      total: investigadores.length,
      asignados,
      sinCentro:
        investigadores.length -
        asignados,
      centros: centros.length,
    };
  }, [investigadores, centros]);

  const investigadoresFiltrados =
    useMemo(() => {
      const termino =
        normalizarTexto(busqueda);

      return investigadores.filter(
        (investigador) => {
          const coincideCentro =
            filtroCentro === "todos" ||
            (filtroCentro ===
              "asignados" &&
              investigador.id_centro !==
                null) ||
            (filtroCentro ===
              "sin_centro" &&
              investigador.id_centro ===
                null);

          if (!coincideCentro) {
            return false;
          }

          if (!termino) {
            return true;
          }

          const contenido =
            normalizarTexto(
              [
                investigador.nombre,
                investigador.email,
                investigador.telefono ??
                  "",
                investigador.centro ??
                  "",
              ].join(" ")
            );

          return contenido.includes(
            termino
          );
        }
      );
    }, [
      busqueda,
      filtroCentro,
      investigadores,
    ]);

  const limpiarFiltros = (): void => {
    setBusqueda("");
    setFiltroCentro("todos");
  };

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    filtroCentro !== "todos";

  const asignarCentro = async (
    investigador: Investigador,
    idCentroNuevo: string
  ): Promise<void> => {
    if (!token) {
      navigate("/login", {
        replace: true,
      });

      return;
    }

    const nuevoCentroId =
      idCentroNuevo === ""
        ? null
        : Number(idCentroNuevo);

    if (
      nuevoCentroId ===
      investigador.id_centro
    ) {
      return;
    }

    const centroSeleccionado =
      nuevoCentroId !== null
        ? centros.find(
            (centro) =>
              centro.id_centro ===
              nuevoCentroId
          )
        : null;

    const resultado =
      await Swal.fire({
        title: nuevoCentroId
          ? "¿Asignar centro?"
          : "¿Quitar centro?",

        html: nuevoCentroId
          ? `Se asignará a <strong>${investigador.nombre}</strong> al centro <strong>${centroSeleccionado?.nombre || "seleccionado"}</strong>.`
          : `<strong>${investigador.nombre}</strong> quedará sin centro de investigación asignado.`,

        icon: "question",
        showCancelButton: true,
        confirmButtonText:
          "Sí, actualizar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#355f4d",
        cancelButtonColor: "#7f8984",
        reverseButtons: true,
      });

    if (!resultado.isConfirmed) {
      return;
    }

    try {
      setActualizandoId(
        investigador.id_usuario
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/investigadores/${investigador.id_usuario}/centro`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            id_centro: nuevoCentroId,
          }),
        }
      );

      const data =
        await leerRespuesta<
          RespuestaApi
        >(respuesta);

      if (
        respuesta.status === 401 ||
        respuesta.status === 403
      ) {
        navigate("/login", {
          replace: true,
        });

        return;
      }

      if (!respuesta.ok) {
        throw new Error(
          obtenerMensajeApi(
            data,
            "No se pudo actualizar el centro."
          )
        );
      }

      setInvestigadores(
        (investigadoresActuales) =>
          investigadoresActuales.map(
            (investigadorActual) =>
              investigadorActual.id_usuario ===
              investigador.id_usuario
                ? {
                    ...investigadorActual,

                    id_centro:
                      nuevoCentroId,

                    centro:
                      centroSeleccionado?.nombre ||
                      null,
                  }
                : investigadorActual
          )
      );

      void Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: nuevoCentroId
          ? "Centro asignado correctamente"
          : "Centro retirado correctamente",
        showConfirmButton: false,
        timer: 2300,
        timerProgressBar: true,
        background: "#ffffff",
        color: "#173f32",
      });
    } catch (
      errorCapturado: unknown
    ) {
      const mensaje =
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo actualizar el centro.";

      await Swal.fire({
        title:
          "No se pudo actualizar",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setActualizandoId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="yolia-researchers-page">
        <section className="yolia-page-header">
          <div>
            <span className="yolia-page-kicker">
              <UserRoundCheck
                size={14}
              />
              Equipo científico
            </span>

            <h1>Investigadores</h1>

            <p>
              Consulta a los investigadores
              registrados y vincúlalos con
              el centro de investigación al
              que pertenecen.
            </p>
          </div>

          <button
            type="button"
            className="yolia-outline-button"
            disabled={loading}
            onClick={() => {
              void cargarDatos();
            }}
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "admin-spin"
                  : ""
              }
            />

            {loading
              ? "Actualizando"
              : "Actualizar"}
          </button>
        </section>

        <section className="yolia-researchers-summary">
          <ResearcherSummaryCard
            icon={<UsersRound size={21} />}
            label="Investigadores"
            value={conteos.total}
            variant="total"
          />

          <ResearcherSummaryCard
            icon={
              <CheckCircle2
                size={21}
              />
            }
            label="Con centro"
            value={conteos.asignados}
            variant="assigned"
          />

          <ResearcherSummaryCard
            icon={
              <AlertCircle size={21} />
            }
            label="Sin centro"
            value={conteos.sinCentro}
            variant="unassigned"
          />

          <ResearcherSummaryCard
            icon={
              <Building2 size={21} />
            }
            label="Centros disponibles"
            value={conteos.centros}
            variant="centers"
          />
        </section>

        <section className="yolia-researchers-toolbar">
          <div className="yolia-search-field">
            <Search size={18} />

            <input
              type="search"
              value={busqueda}
              placeholder="Buscar por nombre, correo, teléfono o centro..."
              aria-label="Buscar investigadores"
              onChange={(evento) =>
                setBusqueda(
                  evento.target.value
                )
              }
            />

            {busqueda && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() =>
                  setBusqueda("")
                }
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="yolia-researcher-filters">
            <button
              type="button"
              className={
                filtroCentro === "todos"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroCentro("todos")
              }
            >
              Todos
            </button>

            <button
              type="button"
              className={
                filtroCentro ===
                "asignados"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroCentro(
                  "asignados"
                )
              }
            >
              Con centro
            </button>

            <button
              type="button"
              className={
                filtroCentro ===
                "sin_centro"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroCentro(
                  "sin_centro"
                )
              }
            >
              Sin centro
            </button>
          </div>
        </section>

        <section className="yolia-researchers-results">
          <div className="yolia-results-heading">
            <div>
              <h2>
                Equipo de investigación
              </h2>

              <p>
                {
                  investigadoresFiltrados.length
                }{" "}
                {investigadoresFiltrados.length ===
                1
                  ? "investigador encontrado"
                  : "investigadores encontrados"}
              </p>
            </div>

            {hayFiltrosActivos && (
              <button
                type="button"
                className="yolia-clear-filters"
                onClick={limpiarFiltros}
              >
                <X size={15} />
                Limpiar filtros
              </button>
            )}
          </div>

          {loading ? (
            <ResearchersSkeleton />
          ) : error ? (
            <ResearchersFeedback
              icon={
                <AlertCircle
                  size={30}
                />
              }
              variant="error"
              title="No se pudieron cargar los investigadores"
              description={error}
              action={
                <button
                  type="button"
                  className="yolia-primary-action"
                  onClick={() => {
                    void cargarDatos();
                  }}
                >
                  <RefreshCw size={17} />
                  Intentar nuevamente
                </button>
              }
            />
          ) : investigadores.length ===
            0 ? (
            <ResearchersFeedback
              icon={
                <UserRoundCheck
                  size={30}
                />
              }
              title="No hay investigadores registrados"
              description="Cuando existan usuarios con rol de investigador aparecerán en esta sección."
            />
          ) : investigadoresFiltrados.length ===
            0 ? (
            <ResearchersFeedback
              icon={<Search size={30} />}
              title="No encontramos coincidencias"
              description="Prueba con otro término o selecciona un filtro diferente."
              action={
                <button
                  type="button"
                  className="yolia-outline-button"
                  onClick={limpiarFiltros}
                >
                  <X size={16} />
                  Limpiar filtros
                </button>
              }
            />
          ) : (
            <div className="yolia-researchers-grid">
              {investigadoresFiltrados.map(
                (investigador) => (
                  <ResearcherCard
                    key={
                      investigador.id_usuario
                    }
                    investigador={
                      investigador
                    }
                    centros={centros}
                    actualizando={
                      actualizandoId ===
                      investigador.id_usuario
                    }
                    onCenterChange={(
                      idCentro
                    ) => {
                      void asignarCentro(
                        investigador,
                        idCentro
                      );
                    }}
                  />
                )
              )}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}

type ResearcherSummaryCardProps = {
  icon: ReactNode;
  label: string;
  value: number;
  variant:
    | "total"
    | "assigned"
    | "unassigned"
    | "centers";
};

function ResearcherSummaryCard({
  icon,
  label,
  value,
  variant,
}: ResearcherSummaryCardProps) {
  return (
    <article
      className={`yolia-researcher-summary-card ${variant}`}
    >
      <div>{icon}</div>

      <span>{label}</span>

      <strong>{value}</strong>
    </article>
  );
}

type ResearcherCardProps = {
  investigador: Investigador;
  centros: Centro[];
  actualizando: boolean;
  onCenterChange: (
    idCentro: string
  ) => void;
};

function ResearcherCard({
  investigador,
  centros,
  actualizando,
  onCenterChange,
}: ResearcherCardProps) {
  const tieneCentro =
    investigador.id_centro !== null;

  return (
    <article className="yolia-researcher-card">
      <div className="yolia-researcher-card-header">
        <div className="yolia-researcher-avatar">
          {obtenerIniciales(
            investigador.nombre
          )}
        </div>

        <span
          className={`yolia-researcher-center-status ${
            tieneCentro
              ? "assigned"
              : "unassigned"
          }`}
        >
          {tieneCentro
            ? "Centro asignado"
            : "Sin centro"}
        </span>
      </div>

      <div className="yolia-researcher-identity">
        <span>Investigador</span>

        <h3>{investigador.nombre}</h3>
      </div>

      <div className="yolia-researcher-contact">
        <ContactItem
          icon={<Mail size={16} />}
          label="Correo electrónico"
          value={investigador.email}
        />

        <ContactItem
          icon={<Phone size={16} />}
          label="Teléfono"
          value={
            investigador.telefono ||
            "Sin teléfono registrado"
          }
        />

        <ContactItem
          icon={
            <Building2 size={16} />
          }
          label="Centro actual"
          value={
            investigador.centro ||
            "Sin centro asignado"
          }
        />
      </div>

      <div className="yolia-researcher-center-field">
        <label
          htmlFor={`centro-investigador-${investigador.id_usuario}`}
        >
          Centro de investigación
        </label>

        <div className="yolia-select-wrapper">
          <Building2 size={16} />

          <select
            id={`centro-investigador-${investigador.id_usuario}`}
            value={
              investigador.id_centro ??
              ""
            }
            disabled={actualizando}
            onChange={(evento) =>
              onCenterChange(
                evento.target.value
              )
            }
          >
            <option value="">
              Sin centro asignado
            </option>

            {centros.map((centro) => (
              <option
                key={centro.id_centro}
                value={centro.id_centro}
              >
                {centro.nombre}
              </option>
            ))}
          </select>

          {actualizando && (
            <RefreshCw
              size={15}
              className="admin-spin"
            />
          )}
        </div>

        <small>
          {actualizando
            ? "Actualizando asignación..."
            : "Selecciona el centro al que pertenece."}
        </small>
      </div>
    </article>
  );
}

type ContactItemProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

function ContactItem({
  icon,
  label,
  value,
}: ContactItemProps) {
  return (
    <div className="yolia-researcher-contact-item">
      <div>{icon}</div>

      <span>{label}</span>

      <strong title={value}>
        {value}
      </strong>
    </div>
  );
}

type ResearchersFeedbackProps = {
  icon: ReactNode;
  title: string;
  description: string;
  variant?: "default" | "error";
  action?: ReactNode;
};

function ResearchersFeedback({
  icon,
  title,
  description,
  variant = "default",
  action,
}: ResearchersFeedbackProps) {
  return (
    <div className="yolia-researchers-feedback">
      <div
        className={`yolia-researchers-feedback-icon ${variant}`}
      >
        {icon}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      {action}
    </div>
  );
}

function ResearchersSkeleton() {
  return (
    <div className="yolia-researchers-grid">
      {Array.from({
        length: 6,
      }).map((_, indice) => (
        <div
          key={indice}
          className="yolia-researcher-skeleton"
        >
          <div />
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}