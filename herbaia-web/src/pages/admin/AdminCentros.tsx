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
  Pencil,
  Phone,
  Plus,
  Power,
  RefreshCw,
  Search,
  Users,
  X,
  XCircle,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";
import "../../styles/admin.css";

type Centro = {
  id_centro: number;
  nombre: string;
  institucion: string;
  correo_contacto: string;
  telefono: string;
  activo: number | boolean;
  investigadores: number;
};

type FormCentro = {
  nombre: string;
  institucion: string;
  correo_contacto: string;
  telefono: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
  centro?: Centro;
};

type FiltroEstado =
  | "todos"
  | "activos"
  | "inactivos";

const REGEX_NOMBRE =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.,()'-]+$/;

const REGEX_CORREO =
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const REGEX_TELEFONO = /^\d{10}$/;

const obtenerMensaje = (
  data: RespuestaApi,
  mensajePredeterminado: string
): string => {
  return (
    data.mensaje ||
    data.message ||
    mensajePredeterminado
  );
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

const escaparHtml = (
  valor: string
): string => {
  return valor
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};

const normalizarTexto = (
  texto: string
): string => {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
};

const formatearTelefono = (
  telefono: string
): string => {
  const numeros = telefono.replace(
    /\D/g,
    ""
  );

  if (numeros.length !== 10) {
    return telefono;
  }

  return `${numeros.slice(
    0,
    3
  )} ${numeros.slice(
    3,
    6
  )} ${numeros.slice(6)}`;
};

export default function AdminCentros() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [centros, setCentros] =
    useState<Centro[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [busqueda, setBusqueda] =
    useState("");

  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>("todos");

  const [
    actualizandoId,
    setActualizandoId,
  ] = useState<number | null>(null);

  const [creando, setCreando] =
    useState(false);

  const cargarCentros =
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

        const respuesta = await fetch(
          `${API_URL}/api/admin/centros`,
          {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data = await leerRespuesta<
          Centro[] | RespuestaApi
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
            obtenerMensaje(
              data as RespuestaApi,
              "No se pudieron cargar los centros."
            )
          );
        }

        setCentros(
          Array.isArray(data)
            ? data.map((centro) => ({
                ...centro,
                nombre:
                  centro.nombre ||
                  "Centro sin nombre",
                institucion:
                  centro.institucion ||
                  "Institución no disponible",
                correo_contacto:
                  centro.correo_contacto ||
                  "Sin correo registrado",
                telefono:
                  centro.telefono || "",
                investigadores:
                  Number(
                    centro.investigadores
                  ) || 0,
                activo:
                  Boolean(centro.activo),
              }))
            : []
        );
      } catch (errorCapturado: unknown) {
        const mensaje =
          errorCapturado instanceof Error
            ? errorCapturado.message
            : "No se pudieron cargar los centros.";

        setError(mensaje);
      } finally {
        setLoading(false);
      }
    }, [navigate, token]);

  useEffect(() => {
    void cargarCentros();
  }, [cargarCentros]);

  const conteos = useMemo(() => {
    const activos = centros.filter(
      (centro) =>
        Boolean(centro.activo)
    ).length;

    const investigadores =
      centros.reduce(
        (total, centro) =>
          total +
          (Number(
            centro.investigadores
          ) || 0),
        0
      );

    return {
      total: centros.length,
      activos,
      inactivos:
        centros.length - activos,
      investigadores,
    };
  }, [centros]);

  const centrosFiltrados =
    useMemo(() => {
      const termino =
        normalizarTexto(busqueda);

      return centros.filter((centro) => {
        const estaActivo =
          Boolean(centro.activo);

        const coincideEstado =
          filtroEstado === "todos" ||
          (filtroEstado === "activos" &&
            estaActivo) ||
          (filtroEstado ===
            "inactivos" &&
            !estaActivo);

        if (!coincideEstado) {
          return false;
        }

        if (!termino) {
          return true;
        }

        const contenido =
          normalizarTexto(
            [
              centro.nombre,
              centro.institucion,
              centro.correo_contacto,
              centro.telefono,
            ].join(" ")
          );

        return contenido.includes(
          termino
        );
      });
    }, [
      busqueda,
      centros,
      filtroEstado,
    ]);

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    filtroEstado !== "todos";

  const limpiarFiltros = (): void => {
    setBusqueda("");
    setFiltroEstado("todos");
  };

  const solicitarDatosCentro = async (
    centro?: Centro
  ): Promise<FormCentro | null> => {
    const nombreInicial =
      centro?.nombre ?? "";

    const institucionInicial =
      centro?.institucion ?? "";

    const correoInicial =
      centro?.correo_contacto ?? "";

    const telefonoInicial = (
      centro?.telefono ?? ""
    )
      .replace(/\D/g, "")
      .slice(0, 10);

    const resultado =
      await Swal.fire<FormCentro>({
        title: centro
          ? "Editar centro"
          : "Nuevo centro",

        html: `
          <div class="yolia-center-modal-form">
            <div class="yolia-center-modal-field">
              <label for="swal-centro-nombre">
                Nombre del centro
              </label>

              <input
                id="swal-centro-nombre"
                class="swal2-input"
                type="text"
                maxlength="150"
                autocomplete="organization"
                placeholder="Centro de Investigación Botánica"
                value="${escaparHtml(
                  nombreInicial
                )}"
              >
            </div>

            <div class="yolia-center-modal-field">
              <label for="swal-centro-institucion">
                Institución
              </label>

              <input
                id="swal-centro-institucion"
                class="swal2-input"
                type="text"
                maxlength="150"
                autocomplete="organization"
                placeholder="Universidad Tecnológica de la Selva"
                value="${escaparHtml(
                  institucionInicial
                )}"
              >
            </div>

            <div class="yolia-center-modal-field">
              <label for="swal-centro-correo">
                Correo de contacto
              </label>

              <input
                id="swal-centro-correo"
                class="swal2-input"
                type="email"
                maxlength="150"
                autocomplete="email"
                placeholder="centro@institucion.edu.mx"
                value="${escaparHtml(
                  correoInicial
                )}"
              >
            </div>

            <div class="yolia-center-modal-field">
              <label for="swal-centro-telefono">
                Teléfono
              </label>

              <input
                id="swal-centro-telefono"
                class="swal2-input"
                type="tel"
                maxlength="10"
                inputmode="numeric"
                autocomplete="tel"
                placeholder="9191234567"
                value="${escaparHtml(
                  telefonoInicial
                )}"
              >
            </div>
          </div>
        `,

        focusConfirm: false,
        showCancelButton: true,

        confirmButtonText: centro
          ? "Guardar cambios"
          : "Crear centro",

        cancelButtonText: "Cancelar",
        confirmButtonColor: "#355f4d",
        cancelButtonColor: "#7f8984",

        customClass: {
          popup: "yolia-modal",
          title: "yolia-modal-title",
        },

        didOpen: () => {
          const inputTelefono =
            document.getElementById(
              "swal-centro-telefono"
            ) as HTMLInputElement | null;

          inputTelefono?.addEventListener(
            "input",
            () => {
              inputTelefono.value =
                inputTelefono.value
                  .replace(/\D/g, "")
                  .slice(0, 10);
            }
          );
        },

        preConfirm: () => {
          const nombre =
            (
              document.getElementById(
                "swal-centro-nombre"
              ) as HTMLInputElement | null
            )?.value.trim() ?? "";

          const institucion =
            (
              document.getElementById(
                "swal-centro-institucion"
              ) as HTMLInputElement | null
            )?.value.trim() ?? "";

          const correoContacto =
            (
              document.getElementById(
                "swal-centro-correo"
              ) as HTMLInputElement | null
            )?.value
              .trim()
              .toLowerCase() ?? "";

          const telefono =
            (
              document.getElementById(
                "swal-centro-telefono"
              ) as HTMLInputElement | null
            )?.value
              .replace(/\D/g, "")
              .trim() ?? "";

          if (
            !nombre ||
            !institucion ||
            !correoContacto ||
            !telefono
          ) {
            Swal.showValidationMessage(
              "Todos los campos son obligatorios."
            );

            return false;
          }

          if (nombre.length < 3) {
            Swal.showValidationMessage(
              "El nombre del centro debe tener al menos 3 caracteres."
            );

            return false;
          }

          if (
            !REGEX_NOMBRE.test(nombre)
          ) {
            Swal.showValidationMessage(
              "El nombre solo puede contener letras y signos permitidos."
            );

            return false;
          }

          if (
            institucion.length < 3
          ) {
            Swal.showValidationMessage(
              "La institución debe tener al menos 3 caracteres."
            );

            return false;
          }

          if (
            !REGEX_NOMBRE.test(
              institucion
            )
          ) {
            Swal.showValidationMessage(
              "La institución solo puede contener letras y signos permitidos."
            );

            return false;
          }

          if (
            !REGEX_CORREO.test(
              correoContacto
            )
          ) {
            Swal.showValidationMessage(
              "Escribe un correo electrónico válido."
            );

            return false;
          }

          if (
            !REGEX_TELEFONO.test(
              telefono
            )
          ) {
            Swal.showValidationMessage(
              "El teléfono debe contener exactamente 10 números."
            );

            return false;
          }

          return {
            nombre,
            institucion,
            correo_contacto:
              correoContacto,
            telefono,
          };
        },
      });

    return resultado.value ?? null;
  };

  const nuevoCentro =
    async (): Promise<void> => {
      const formValues =
        await solicitarDatosCentro();

      if (!formValues || !token) {
        return;
      }

      try {
        setCreando(true);

        const respuesta = await fetch(
          `${API_URL}/api/admin/centros`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
              Authorization:
                `Bearer ${token}`,
            },
            body: JSON.stringify(
              formValues
            ),
          }
        );

        const data =
          await leerRespuesta<RespuestaApi>(
            respuesta
          );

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
            obtenerMensaje(
              data,
              "No se pudo crear el centro."
            )
          );
        }

        await cargarCentros();

        void Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title:
            "Centro creado correctamente",
          showConfirmButton: false,
          timer: 2200,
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
            : "No se pudo crear el centro.";

        await Swal.fire({
          title:
            "No se pudo crear el centro",
          text: mensaje,
          icon: "error",
          confirmButtonColor: "#b85c50",
        });
      } finally {
        setCreando(false);
      }
    };

  const editarCentro = async (
    centro: Centro
  ): Promise<void> => {
    const formValues =
      await solicitarDatosCentro(centro);

    if (!formValues || !token) {
      return;
    }

    try {
      setActualizandoId(
        centro.id_centro
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/centros/${centro.id_centro}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify(
            formValues
          ),
        }
      );

      const data =
        await leerRespuesta<RespuestaApi>(
          respuesta
        );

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
          obtenerMensaje(
            data,
            "No se pudo actualizar el centro."
          )
        );
      }

      setCentros(
        (centrosActuales) =>
          centrosActuales.map(
            (centroActual) =>
              centroActual.id_centro ===
              centro.id_centro
                ? {
                    ...centroActual,
                    ...formValues,
                  }
                : centroActual
          )
      );

      void Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          "Centro actualizado correctamente",
        showConfirmButton: false,
        timer: 2200,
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

  const cambiarEstadoCentro = async (
    centro: Centro
  ): Promise<void> => {
    const estaActivo =
      Boolean(centro.activo);

    const resultado =
      await Swal.fire({
        title: estaActivo
          ? "¿Desactivar centro?"
          : "¿Activar centro?",

        html: estaActivo
          ? `<strong>${escaparHtml(
              centro.nombre
            )}</strong> dejará de operar temporalmente.`
          : `<strong>${escaparHtml(
              centro.nombre
            )}</strong> volverá a estar disponible.`,

        icon: "warning",
        showCancelButton: true,

        confirmButtonText: estaActivo
          ? "Sí, desactivar"
          : "Sí, activar",

        cancelButtonText: "Cancelar",

        confirmButtonColor: estaActivo
          ? "#b85c50"
          : "#355f4d",

        cancelButtonColor: "#7f8984",
        reverseButtons: true,
      });

    if (
      !resultado.isConfirmed ||
      !token
    ) {
      return;
    }

    try {
      setActualizandoId(
        centro.id_centro
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/centros/${centro.id_centro}/estado`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify({
            activo: estaActivo ? 0 : 1,
          }),
        }
      );

      const data =
        await leerRespuesta<RespuestaApi>(
          respuesta
        );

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
          obtenerMensaje(
            data,
            "No se pudo cambiar el estado del centro."
          )
        );
      }

      setCentros(
        (centrosActuales) =>
          centrosActuales.map(
            (centroActual) =>
              centroActual.id_centro ===
              centro.id_centro
                ? {
                    ...centroActual,
                    activo: !estaActivo,
                  }
                : centroActual
          )
      );

      void Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: estaActivo
          ? "Centro desactivado"
          : "Centro activado",
        showConfirmButton: false,
        timer: 2200,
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
          : "No se pudo cambiar el estado.";

      await Swal.fire({
        title:
          "No se pudo cambiar el estado",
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
      <div className="yolia-centers-page">
        <section className="yolia-page-header">
          <div>
            <span className="yolia-page-kicker">
              <Building2 size={14} />
              Red científica
            </span>

            <h1>
              Centros de investigación
            </h1>

            <p>
              Administra las instituciones
              encargadas de validar la
              información científica
              publicada en Yolia.
            </p>
          </div>

          <div className="yolia-page-header-actions">
            <button
              type="button"
              className="yolia-outline-button"
              disabled={loading}
              onClick={() => {
                void cargarCentros();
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

            <button
              type="button"
              className="yolia-primary-action"
              disabled={creando}
              onClick={() => {
                void nuevoCentro();
              }}
            >
              {creando ? (
                <RefreshCw
                  size={18}
                  className="admin-spin"
                />
              ) : (
                <Plus size={18} />
              )}

              {creando
                ? "Creando"
                : "Nuevo centro"}
            </button>
          </div>
        </section>

        <section className="yolia-centers-summary">
          <CenterSummaryCard
            icon={<Building2 size={21} />}
            label="Centros registrados"
            value={conteos.total}
            variant="total"
          />

          <CenterSummaryCard
            icon={
              <CheckCircle2 size={21} />
            }
            label="Centros activos"
            value={conteos.activos}
            variant="active"
          />

          <CenterSummaryCard
            icon={<XCircle size={21} />}
            label="Centros inactivos"
            value={conteos.inactivos}
            variant="inactive"
          />

          <CenterSummaryCard
            icon={<Users size={21} />}
            label="Investigadores"
            value={
              conteos.investigadores
            }
            variant="researchers"
          />
        </section>

        <section className="yolia-centers-toolbar">
          <div className="yolia-search-field">
            <Search size={18} />

            <input
              type="search"
              placeholder="Buscar centro, institución, correo o teléfono..."
              value={busqueda}
              aria-label="Buscar centros"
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

          <div className="yolia-center-filters">
            <button
              type="button"
              className={
                filtroEstado === "todos"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroEstado("todos")
              }
            >
              Todos
            </button>

            <button
              type="button"
              className={
                filtroEstado === "activos"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroEstado("activos")
              }
            >
              Activos
            </button>

            <button
              type="button"
              className={
                filtroEstado ===
                "inactivos"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFiltroEstado(
                  "inactivos"
                )
              }
            >
              Inactivos
            </button>
          </div>
        </section>

        <section className="yolia-centers-results">
          <div className="yolia-results-heading">
            <div>
              <h2>
                Instituciones registradas
              </h2>

              <p>
                {centrosFiltrados.length}{" "}
                {centrosFiltrados.length ===
                1
                  ? "centro encontrado"
                  : "centros encontrados"}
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
            <CentersSkeleton />
          ) : error ? (
            <CentersFeedback
              icon={
                <AlertCircle size={30} />
              }
              variant="error"
              title="No se pudieron cargar los centros"
              description={error}
              action={
                <button
                  type="button"
                  className="yolia-primary-action"
                  onClick={() => {
                    void cargarCentros();
                  }}
                >
                  <RefreshCw size={17} />
                  Intentar nuevamente
                </button>
              }
            />
          ) : centros.length === 0 ? (
            <CentersFeedback
              icon={<Building2 size={30} />}
              title="Todavía no hay centros"
              description="Registra el primer centro de investigación para comenzar a construir la red científica."
              action={
                <button
                  type="button"
                  className="yolia-primary-action"
                  onClick={() => {
                    void nuevoCentro();
                  }}
                >
                  <Plus size={17} />
                  Registrar centro
                </button>
              }
            />
          ) : centrosFiltrados.length ===
            0 ? (
            <CentersFeedback
              icon={<Search size={30} />}
              title="No encontramos coincidencias"
              description="Prueba con otro término o selecciona un estado diferente."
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
            <div className="yolia-centers-grid">
              {centrosFiltrados.map(
                (centro) => (
                  <CenterCard
                    key={centro.id_centro}
                    centro={centro}
                    actualizando={
                      actualizandoId ===
                      centro.id_centro
                    }
                    onEdit={() => {
                      void editarCentro(
                        centro
                      );
                    }}
                    onToggle={() => {
                      void cambiarEstadoCentro(
                        centro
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

type CenterSummaryCardProps = {
  icon: ReactNode;
  label: string;
  value: number;
  variant:
    | "total"
    | "active"
    | "inactive"
    | "researchers";
};

function CenterSummaryCard({
  icon,
  label,
  value,
  variant,
}: CenterSummaryCardProps) {
  return (
    <article
      className={`yolia-center-summary-card ${variant}`}
    >
      <div>{icon}</div>

      <span>{label}</span>

      <strong>{value}</strong>
    </article>
  );
}

type CenterCardProps = {
  centro: Centro;
  actualizando: boolean;
  onEdit: () => void;
  onToggle: () => void;
};

function CenterCard({
  centro,
  actualizando,
  onEdit,
  onToggle,
}: CenterCardProps) {
  const estaActivo =
    Boolean(centro.activo);

  const totalInvestigadores =
    Number(centro.investigadores) || 0;

  return (
    <article
      className={`yolia-center-card ${
        estaActivo ? "" : "inactive"
      }`}
    >
      <div className="yolia-center-card-header">
        <div className="yolia-center-icon">
          <Building2 size={23} />
        </div>

        <span
          className={`yolia-center-status ${
            estaActivo
              ? "active"
              : "inactive"
          }`}
        >
          {estaActivo
            ? "Activo"
            : "Inactivo"}
        </span>
      </div>

      <div className="yolia-center-identity">
        <span>
          Centro de investigación
        </span>

        <h3>{centro.nombre}</h3>

        <p>{centro.institucion}</p>
      </div>

      <div className="yolia-center-contact-list">
        <CenterInfoItem
          icon={<Mail size={16} />}
          label="Correo"
          value={centro.correo_contacto}
        />

        <CenterInfoItem
          icon={<Phone size={16} />}
          label="Teléfono"
          value={formatearTelefono(
            centro.telefono
          )}
        />

        <CenterInfoItem
          icon={<Users size={16} />}
          label="Equipo científico"
          value={`${totalInvestigadores} ${
            totalInvestigadores === 1
              ? "investigador"
              : "investigadores"
          }`}
        />
      </div>

      <div className="yolia-center-card-actions">
        <button
          type="button"
          className="edit"
          disabled={actualizando}
          onClick={onEdit}
        >
          <Pencil size={16} />
          Editar
        </button>

        <button
          type="button"
          className={
            estaActivo
              ? "deactivate"
              : "activate"
          }
          disabled={actualizando}
          onClick={onToggle}
        >
          {actualizando ? (
            <RefreshCw
              size={16}
              className="admin-spin"
            />
          ) : (
            <Power size={16} />
          )}

          {actualizando
            ? "Actualizando"
            : estaActivo
              ? "Desactivar"
              : "Activar"}
        </button>
      </div>
    </article>
  );
}

type CenterInfoItemProps = {
  icon: ReactNode;
  label: string;
  value: string;
};

function CenterInfoItem({
  icon,
  label,
  value,
}: CenterInfoItemProps) {
  return (
    <div className="yolia-center-info-item">
      <div>{icon}</div>

      <span>{label}</span>

      <strong title={value}>
        {value}
      </strong>
    </div>
  );
}

type CentersFeedbackProps = {
  icon: ReactNode;
  title: string;
  description: string;
  variant?: "default" | "error";
  action?: ReactNode;
};

function CentersFeedback({
  icon,
  title,
  description,
  variant = "default",
  action,
}: CentersFeedbackProps) {
  return (
    <div className="yolia-centers-feedback">
      <div
        className={`yolia-centers-feedback-icon ${variant}`}
      >
        {icon}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      {action}
    </div>
  );
}

function CentersSkeleton() {
  return (
    <div className="yolia-centers-grid">
      {Array.from({
        length: 6,
      }).map((_, indice) => (
        <div
          key={indice}
          className="yolia-center-skeleton"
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