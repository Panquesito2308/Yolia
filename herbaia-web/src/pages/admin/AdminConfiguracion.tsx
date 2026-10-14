import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Activity,
  AlertCircle,
  Bell,
  CheckCircle2,
  Crown,
  FileWarning,
  Leaf,
  RefreshCw,
  Save,
  Server,
  ShieldAlert,
  Sparkles,
  Wrench,
  XCircle,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";
import "../../styles/admin.css";

type EstadoSistema =
  | "activo"
  | "mantenimiento"
  | "inactivo";

type Configuracion = {
  nombre_plataforma: string;
  estado_sistema: EstadoSistema;
  premium_activo: boolean;
  notificaciones_revision: boolean;
  advertencia_medica: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
  configuracion?: Configuracion;
};

const CONFIGURACION_INICIAL: Configuracion = {
  nombre_plataforma: "Yolia",
  estado_sistema: "activo",
  premium_activo: true,
  notificaciones_revision: true,
  advertencia_medica:
    "La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.",
};

const REGEX_NOMBRE =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]+$/;

const leerRespuesta = async <T,>(
  respuesta: Response
): Promise<T> => {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
};

const obtenerMensaje = (
  data: RespuestaApi,
  predeterminado: string
): string => {
  return (
    data.mensaje ||
    data.message ||
    predeterminado
  );
};

const normalizarConfiguracion = (
  data: Configuracion | RespuestaApi
): Configuracion => {
  const configuracion =
    "configuracion" in data &&
    data.configuracion
      ? data.configuracion
      : (data as Configuracion);

  return {
    nombre_plataforma:
      configuracion.nombre_plataforma ??
      CONFIGURACION_INICIAL.nombre_plataforma,

    estado_sistema:
      configuracion.estado_sistema ??
      CONFIGURACION_INICIAL.estado_sistema,

    premium_activo: Boolean(
      configuracion.premium_activo
    ),

    notificaciones_revision: Boolean(
      configuracion.notificaciones_revision
    ),

    advertencia_medica:
      configuracion.advertencia_medica ??
      CONFIGURACION_INICIAL.advertencia_medica,
  };
};

export default function AdminConfiguracion() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [config, setConfig] =
    useState<Configuracion>(
      CONFIGURACION_INICIAL
    );

  const [configOriginal, setConfigOriginal] =
    useState<Configuracion>(
      CONFIGURACION_INICIAL
    );

  const [loading, setLoading] =
    useState(true);

  const [guardando, setGuardando] =
    useState(false);

  const [error, setError] =
    useState("");

  const cargarConfiguracion =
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
          `${API_URL}/api/admin/configuracion`,
          {
            method: "GET",
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const data = await leerRespuesta<
          Configuracion | RespuestaApi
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
              "No se pudo cargar la configuración."
            )
          );
        }

        const configuracion =
          normalizarConfiguracion(data);

        setConfig(configuracion);
        setConfigOriginal(configuracion);
      } catch (errorCapturado: unknown) {
        const mensaje =
          errorCapturado instanceof Error
            ? errorCapturado.message
            : "No se pudo cargar la configuración.";

        setError(mensaje);
      } finally {
        setLoading(false);
      }
    }, [navigate, token]);

  useEffect(() => {
    void cargarConfiguracion();
  }, [cargarConfiguracion]);

  const hayCambios = useMemo(() => {
    return (
      JSON.stringify(config) !==
      JSON.stringify(configOriginal)
    );
  }, [config, configOriginal]);

  const estadoVisual = useMemo(() => {
    switch (config.estado_sistema) {
      case "mantenimiento":
        return {
          texto: "Mantenimiento",
          descripcion:
            "La plataforma está temporalmente en mantenimiento.",
          icono: <Wrench size={20} />,
          clase: "maintenance",
        };

      case "inactivo":
        return {
          texto: "Inactivo",
          descripcion:
            "El acceso general a la plataforma está deshabilitado.",
          icono: <XCircle size={20} />,
          clase: "inactive",
        };

      default:
        return {
          texto: "Activo",
          descripcion:
            "La plataforma está disponible y operando normalmente.",
          icono: <CheckCircle2 size={20} />,
          clase: "active",
        };
    }
  }, [config.estado_sistema]);

  const cambiarValor = (
    evento: ChangeEvent<
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
    >
  ): void => {
    const elemento = evento.target;
    const { name } = elemento;

    if (
      elemento instanceof HTMLInputElement &&
      elemento.type === "checkbox"
    ) {
      setConfig((actual) => ({
        ...actual,
        [name]: elemento.checked,
      }));

      return;
    }

    setConfig((actual) => ({
      ...actual,
      [name]: elemento.value,
    }));
  };

  const validarFormulario =
    (): string | null => {
      const nombre =
        config.nombre_plataforma.trim();

      const advertencia =
        config.advertencia_medica.trim();

      if (!nombre) {
        return "El nombre de la plataforma es obligatorio.";
      }

      if (nombre.length < 3) {
        return "El nombre debe tener al menos 3 caracteres.";
      }

      if (nombre.length > 100) {
        return "El nombre no puede superar los 100 caracteres.";
      }

      if (!REGEX_NOMBRE.test(nombre)) {
        return "El nombre de la plataforma solo puede contener letras, espacios, apóstrofes y guiones.";
      }

      if (!advertencia) {
        return "La advertencia médica es obligatoria.";
      }

      if (advertencia.length < 30) {
        return "La advertencia médica debe tener al menos 30 caracteres.";
      }

      if (advertencia.length > 1000) {
        return "La advertencia médica no puede superar los 1000 caracteres.";
      }

      return null;
    };

  const guardarConfiguracion = async (
    evento?: FormEvent
  ): Promise<void> => {
    evento?.preventDefault();

    const errorValidacion =
      validarFormulario();

    if (errorValidacion) {
      await Swal.fire({
        title: "Revisa los datos",
        text: errorValidacion,
        icon: "warning",
        confirmButtonColor: "#355f4d",
      });

      return;
    }

    if (!token) {
      navigate("/login", {
        replace: true,
      });

      return;
    }

    const configuracionLimpia: Configuracion =
      {
        ...config,
        nombre_plataforma:
          config.nombre_plataforma.trim(),
        advertencia_medica:
          config.advertencia_medica.trim(),
      };

    try {
      setGuardando(true);

      const respuesta = await fetch(
        `${API_URL}/api/admin/configuracion`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify(
            configuracionLimpia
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
            "No se pudo guardar la configuración."
          )
        );
      }

      setConfig(configuracionLimpia);
      setConfigOriginal(
        configuracionLimpia
      );

      void Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          data.mensaje ||
          "Configuración guardada",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
        background: "#ffffff",
        color: "#173f32",
      });
    } catch (errorCapturado: unknown) {
      const mensaje =
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo guardar la configuración.";

      await Swal.fire({
        title:
          "No se pudieron guardar los cambios",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setGuardando(false);
    }
  };

  const restaurarCambios =
    async (): Promise<void> => {
      if (!hayCambios) {
        return;
      }

      const resultado = await Swal.fire({
        title: "¿Descartar cambios?",
        text: "La configuración volverá al último estado guardado.",
        icon: "question",
        showCancelButton: true,
        confirmButtonText:
          "Sí, descartar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#b85c50",
        cancelButtonColor: "#7f8984",
        reverseButtons: true,
      });

      if (resultado.isConfirmed) {
        setConfig(configOriginal);
      }
    };

  return (
    <AdminLayout>
      <div className="yolia-config-page">
        <section className="yolia-page-header">
          <div>
            <span className="yolia-page-kicker">
              <Sparkles size={14} />
              Administración del sistema
            </span>

            <h1>Configuración</h1>

            <p>
              Controla la identidad,
              disponibilidad y funciones
              generales de Yolia.
            </p>
          </div>

          <div className="yolia-page-header-actions">
            <button
              type="button"
              className="yolia-outline-button"
              disabled={
                loading || guardando
              }
              onClick={() => {
                void cargarConfiguracion();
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

              Actualizar
            </button>

            <button
              type="button"
              className="yolia-primary-action"
              disabled={
                loading ||
                guardando ||
                !hayCambios
              }
              onClick={() => {
                void guardarConfiguracion();
              }}
            >
              {guardando ? (
                <RefreshCw
                  size={18}
                  className="admin-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {guardando
                ? "Guardando..."
                : "Guardar cambios"}
            </button>
          </div>
        </section>

        {loading ? (
          <ConfiguracionSkeleton />
        ) : error ? (
          <section className="yolia-config-feedback">
            <div className="error">
              <AlertCircle size={32} />
            </div>

            <h2>
              No se pudo cargar la
              configuración
            </h2>

            <p>{error}</p>

            <button
              type="button"
              className="yolia-primary-action"
              onClick={() => {
                void cargarConfiguracion();
              }}
            >
              <RefreshCw size={17} />
              Intentar nuevamente
            </button>
          </section>
        ) : (
          <>
            <section className="yolia-config-summary">
              <article
                className={`yolia-config-status-card ${estadoVisual.clase}`}
              >
                <div className="yolia-config-status-icon">
                  {estadoVisual.icono}
                </div>

                <div>
                  <span>
                    Estado del sistema
                  </span>

                  <strong>
                    {estadoVisual.texto}
                  </strong>

                  <p>
                    {
                      estadoVisual.descripcion
                    }
                  </p>
                </div>
              </article>

              <article className="yolia-config-mini-card premium">
                <div>
                  <Crown size={20} />
                </div>

                <span>
                  Funciones premium
                </span>

                <strong>
                  {config.premium_activo
                    ? "Habilitadas"
                    : "Deshabilitadas"}
                </strong>
              </article>

              <article className="yolia-config-mini-card notifications">
                <div>
                  <Bell size={20} />
                </div>

                <span>
                  Notificaciones
                </span>

                <strong>
                  {config.notificaciones_revision
                    ? "Activadas"
                    : "Desactivadas"}
                </strong>
              </article>

              <article className="yolia-config-mini-card warning">
                <div>
                  <FileWarning size={20} />
                </div>

                <span>
                  Aviso médico
                </span>

                <strong>
                  {
                    config.advertencia_medica
                      .length
                  }{" "}
                  caracteres
                </strong>
              </article>
            </section>

            <form
              className="yolia-config-form"
              onSubmit={(evento) => {
                void guardarConfiguracion(
                  evento
                );
              }}
            >
              <section className="yolia-config-card">
                <div className="yolia-config-card-heading">
                  <div className="identity">
                    <Leaf size={21} />
                  </div>

                  <div>
                    <h2>
                      Identidad de la
                      plataforma
                    </h2>

                    <p>
                      Define el nombre público
                      y la disponibilidad
                      general del sistema.
                    </p>
                  </div>
                </div>

                <div className="yolia-config-grid">
                  <div className="yolia-config-field">
                    <label htmlFor="nombre-plataforma">
                      Nombre de la plataforma
                    </label>

                    <div className="yolia-config-input-wrap">
                      <Leaf size={17} />

                      <input
                        id="nombre-plataforma"
                        type="text"
                        name="nombre_plataforma"
                        maxLength={100}
                        value={
                          config.nombre_plataforma
                        }
                        onChange={
                          cambiarValor
                        }
                        placeholder="Ejemplo: Yolia"
                      />
                    </div>

                    <small>
                      Solo se permiten letras,
                      espacios, guiones y
                      apóstrofes.
                    </small>
                  </div>

                  <div className="yolia-config-field">
                    <label htmlFor="estado-sistema">
                      Estado del sistema
                    </label>

                    <div className="yolia-config-input-wrap">
                      <Server size={17} />

                      <select
                        id="estado-sistema"
                        name="estado_sistema"
                        value={
                          config.estado_sistema
                        }
                        onChange={
                          cambiarValor
                        }
                      >
                        <option value="activo">
                          Activo
                        </option>

                        <option value="mantenimiento">
                          Mantenimiento
                        </option>

                        <option value="inactivo">
                          Inactivo
                        </option>
                      </select>
                    </div>

                    <small>
                      Esta opción controla la
                      disponibilidad general.
                    </small>
                  </div>
                </div>

                <div
                  className={`yolia-system-preview ${estadoVisual.clase}`}
                >
                  <div>
                    {estadoVisual.icono}
                  </div>

                  <div>
                    <strong>
                      Vista previa:{" "}
                      {estadoVisual.texto}
                    </strong>

                    <p>
                      {
                        estadoVisual.descripcion
                      }
                    </p>
                  </div>
                </div>
              </section>
              
              <section className="yolia-config-card">
                <div className="yolia-config-card-heading">
                  <div className="medical">
                    <ShieldAlert size={21} />
                  </div>

                  <div>
                    <h2>
                      Advertencia médica
                    </h2>

                    <p>
                      Define el mensaje legal
                      que se mostrará a los
                      usuarios de Yolia.
                    </p>
                  </div>
                </div>

                <div className="yolia-config-field">
                  <div className="yolia-config-label-row">
                    <label htmlFor="advertencia-medica">
                      Mensaje legal
                    </label>

                    <span
                      className={
                        config
                          .advertencia_medica
                          .length > 900
                          ? "warning"
                          : ""
                      }
                    >
                      {
                        config
                          .advertencia_medica
                          .length
                      }
                      /1000
                    </span>
                  </div>

                  <textarea
                    id="advertencia-medica"
                    name="advertencia_medica"
                    value={
                      config.advertencia_medica
                    }
                    onChange={cambiarValor}
                    rows={6}
                    maxLength={1000}
                    placeholder="Escribe la advertencia médica..."
                  />

                  <div className="yolia-medical-hint">
                    <ShieldAlert size={16} />

                    <p>
                      Este mensaje debe aclarar
                      que la información de
                      Yolia no sustituye una
                      consulta, diagnóstico o
                      tratamiento profesional.
                    </p>
                  </div>
                </div>
              </section>

              <section className="yolia-config-save-bar">
                <div>
                  <Activity size={19} />

                  <div>
                    <strong>
                      {hayCambios
                        ? "Tienes cambios sin guardar"
                        : "La configuración está actualizada"}
                    </strong>

                    <p>
                      {hayCambios
                        ? "Guarda los cambios para aplicarlos en la plataforma."
                        : "No existen modificaciones pendientes."}
                    </p>
                  </div>
                </div>

                <div className="yolia-config-save-actions">
                  <button
                    type="button"
                    className="yolia-outline-button"
                    disabled={
                      !hayCambios ||
                      guardando
                    }
                    onClick={() => {
                      void restaurarCambios();
                    }}
                  >
                    Descartar
                  </button>

                  <button
                    type="submit"
                    className="yolia-primary-action"
                    disabled={
                      !hayCambios ||
                      guardando
                    }
                  >
                    {guardando ? (
                      <RefreshCw
                        size={17}
                        className="admin-spin"
                      />
                    ) : (
                      <Save size={17} />
                    )}

                    {guardando
                      ? "Guardando..."
                      : "Guardar cambios"}
                  </button>
                </div>
              </section>
            </form>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function ConfiguracionSkeleton() {
  return (
    <div className="yolia-config-skeleton">
      <div className="yolia-config-skeleton-summary">
        {Array.from({
          length: 4,
        }).map((_, indice) => (
          <div key={indice}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>

      {Array.from({
        length: 4,
      }).map((_, indice) => (
        <div
          key={indice}
          className="yolia-config-skeleton-card"
        >
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}