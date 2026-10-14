import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Eye,
  LoaderCircle,
  RefreshCw,
  Repeat2,
  Search,
  UserRound,
  XCircle,
} from "lucide-react";

import Swal from "sweetalert2";

import AdminLayout from "../../layouts/AdminLayout";
import { API_URL } from "../../config/api";
import { obtenerToken } from "../../utils/auth";

type EstadoSuscripcion =
  | "pendiente"
  | "autorizada"
  | "activa"
  | "pausada"
  | "cancelada"
  | "vencida";

type Suscripcion = {
  id_suscripcion: number;
  id_usuario: number;
  id_plan: number;
  proveedor: string;
  id_plan_mp: string | null;
  id_suscripcion_mp: string | null;
  estado: EstadoSuscripcion;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  renovacion_automatica: number | boolean;
  payer_email: string | null;
  created_at: string;
  updated_at: string;

  usuario_nombre: string;
  usuario_email: string | null;
  usuario_telefono: string | null;
  usuario_avatar: string | null;
  es_premium: number | boolean;

  plan_nombre: string;
  plan_descripcion: string | null;
  plan_precio: number | string;
  plan_moneda: string;
  duracion_dias: number;
  escaneos_ilimitados: number | boolean;
  sin_anuncios: number | boolean;
  ia_premium: number | boolean;

  total_pagos: number | string;
  total_pagado: number | string;
  ultimo_pago: string | null;
};

type EstadisticasSuscripciones = {
  total: number;
  activas: number;
  pendientes: number;
  canceladas: number;
  vencidas: number;
  renovacion_automatica: number;
  ingresos_totales: number;
  ingresos_mes: number;
};

type Pago = {
  id_pago: number;
  id_suscripcion: number;
  id_pago_mp: string | null;
  referencia_externa: string | null;
  monto: number | string;
  moneda: string;
  metodo_pago: string | null;
  estado: string;
  fecha_pago: string | null;
  created_at: string;
  updated_at: string;
};

type DetalleSuscripcion = {
  suscripcion: Suscripcion;
  pagos: Pago[];
};

type RespuestaApi = {
  mensaje?: string;
};

const estadisticasIniciales: EstadisticasSuscripciones = {
  total: 0,
  activas: 0,
  pendientes: 0,
  canceladas: 0,
  vencidas: 0,
  renovacion_automatica: 0,
  ingresos_totales: 0,
  ingresos_mes: 0,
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

const formatearFecha = (
  fecha: string | null
): string => {
  if (!fecha) {
    return "No disponible";
  }

  const fechaConvertida = new Date(fecha);

  if (
    Number.isNaN(
      fechaConvertida.getTime()
    )
  ) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(fechaConvertida);
};

const formatearFechaHora = (
  fecha: string | null
): string => {
  if (!fecha) {
    return "No disponible";
  }

  const fechaConvertida = new Date(fecha);

  if (
    Number.isNaN(
      fechaConvertida.getTime()
    )
  ) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fechaConvertida);
};

const formatearDinero = (
  valor: number | string,
  moneda = "MXN"
): string => {
  const monto = Number(valor);

  if (Number.isNaN(monto)) {
    return "$0.00";
  }

  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: moneda || "MXN",
  }).format(monto);
};

const obtenerIniciales = (
  nombre: string
): string => {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) =>
      parte.charAt(0).toUpperCase()
    )
    .join("");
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

const construirAvatarUrl = (
  avatar: string | null
): string | null => {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://")
  ) {
    return avatar;
  }

  const ruta = avatar.replace(/^\/+/, "");

  if (ruta.startsWith("uploads/")) {
    return `${API_URL}/${ruta}`;
  }

  return `${API_URL}/uploads/avatars/${ruta}`;
};

const obtenerEtiquetaEstado = (
  estado: EstadoSuscripcion
): string => {
  const etiquetas: Record<
    EstadoSuscripcion,
    string
  > = {
    pendiente: "Pendiente",
    autorizada: "Autorizada",
    activa: "Activa",
    pausada: "Pausada",
    cancelada: "Cancelada",
    vencida: "Vencida",
  };

  return etiquetas[estado];
};

export default function AdminSuscripciones() {
  const token = obtenerToken();

  const [
    suscripciones,
    setSuscripciones,
  ] = useState<Suscripcion[]>([]);

  const [
    estadisticas,
    setEstadisticas,
  ] = useState<EstadisticasSuscripciones>(
    estadisticasIniciales
  );

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    filtroEstado,
    setFiltroEstado,
  ] = useState("");

  const [
    filtroRenovacion,
    setFiltroRenovacion,
  ] = useState("");

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    cargandoAccion,
    setCargandoAccion,
  ] = useState<number | null>(null);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const cargarSuscripciones =
    useCallback(async (): Promise<void> => {
      if (!token) {
        setCargando(false);
        setError(
          "No se encontró una sesión válida."
        );

        return;
      }

      try {
        setCargando(true);
        setError(null);

        const parametros =
          new URLSearchParams();

        if (busqueda.trim()) {
          parametros.set(
            "buscar",
            busqueda.trim()
          );
        }

        if (filtroEstado) {
          parametros.set(
            "estado",
            filtroEstado
          );
        }

        if (filtroRenovacion) {
          parametros.set(
            "renovacion",
            filtroRenovacion
          );
        }

        const query =
          parametros.toString();

        const respuesta = await fetch(
          `${API_URL}/api/admin/suscripciones${
            query ? `?${query}` : ""
          }`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data =
          await leerRespuesta<
            Suscripcion[] | RespuestaApi
          >(respuesta);

        if (!respuesta.ok) {
          throw new Error(
            !Array.isArray(data)
              ? data.mensaje ||
                  "No se pudieron cargar las suscripciones."
              : "No se pudieron cargar las suscripciones."
          );
        }

        setSuscripciones(
          Array.isArray(data) ? data : []
        );
      } catch (errorCarga) {
        console.error(
          "Error al cargar suscripciones:",
          errorCarga
        );

        setSuscripciones([]);

        setError(
          errorCarga instanceof Error
            ? errorCarga.message
            : "No se pudieron cargar las suscripciones."
        );
      } finally {
        setCargando(false);
      }
    }, [
      token,
      busqueda,
      filtroEstado,
      filtroRenovacion,
    ]);

  const cargarEstadisticas =
    useCallback(async (): Promise<void> => {
      if (!token) {
        return;
      }

      try {
        const respuesta = await fetch(
          `${API_URL}/api/admin/suscripciones/estadisticas`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data =
          await leerRespuesta<
            EstadisticasSuscripciones | RespuestaApi
          >(respuesta);

        if (!respuesta.ok) {
          throw new Error(
            (data as RespuestaApi).mensaje ||
              "No se pudieron cargar las estadísticas."
          );
        }

        setEstadisticas({
          ...estadisticasIniciales,
          ...(data as EstadisticasSuscripciones),
        });
      } catch (errorEstadisticas) {
        console.error(
          "Error al cargar estadísticas:",
          errorEstadisticas
        );

        setEstadisticas(
          estadisticasIniciales
        );
      }
    }, [token]);

  useEffect(() => {
    const temporizador =
      window.setTimeout(() => {
        void cargarSuscripciones();
      }, 350);

    return () => {
      window.clearTimeout(
        temporizador
      );
    };
  }, [cargarSuscripciones]);

  useEffect(() => {
    void cargarEstadisticas();
  }, [cargarEstadisticas]);

  const recargarTodo =
    async (): Promise<void> => {
      await Promise.all([
        cargarSuscripciones(),
        cargarEstadisticas(),
      ]);
    };

  const verDetalle = async (
    suscripcion: Suscripcion
  ): Promise<void> => {
    try {
      setCargandoAccion(
        suscripcion.id_suscripcion
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/suscripciones/${suscripcion.id_suscripcion}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data =
        await leerRespuesta<
          DetalleSuscripcion | RespuestaApi
        >(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          (data as RespuestaApi).mensaje ||
            "No se pudo cargar el detalle."
        );
      }

      const detalle =
        data as DetalleSuscripcion;

      const usuario =
        detalle.suscripcion;

      const avatarUrl =
        construirAvatarUrl(
          usuario.usuario_avatar
        );

      const avatarHtml = avatarUrl
        ? `
          <img
            src="${avatarUrl}"
            alt="${escaparHtml(
              usuario.usuario_nombre
            )}"
            class="admin-subscription-modal-avatar"
          />
        `
        : `
          <div class="admin-subscription-modal-fallback">
            ${escaparHtml(
              obtenerIniciales(
                usuario.usuario_nombre
              )
            )}
          </div>
        `;

      const pagosHtml =
        detalle.pagos.length > 0
          ? detalle.pagos
              .map(
                (pago) => `
                  <div class="admin-subscription-payment-item">
                    <div>
                      <strong>
                        ${formatearDinero(
                          pago.monto,
                          pago.moneda
                        )}
                      </strong>

                      <span>
                        ${
                          pago.metodo_pago ||
                          "Método no disponible"
                        }
                      </span>
                    </div>

                    <div>
                      <span class="admin-payment-state ${pago.estado}">
                        ${pago.estado}
                      </span>

                      <small>
                        ${formatearFechaHora(
                          pago.fecha_pago ||
                            pago.created_at
                        )}
                      </small>
                    </div>
                  </div>
                `
              )
              .join("")
          : `
            <div class="admin-subscription-no-payments">
              No hay pagos registrados.
            </div>
          `;

      await Swal.fire({
        width: 720,

        title:
          "Detalle de suscripción",

        html: `
          <div class="admin-subscription-detail">
            <div class="admin-subscription-user-summary">
              ${avatarHtml}

              <div>
                <strong>
                  ${escaparHtml(
                    usuario.usuario_nombre
                  )}
                </strong>

                <span>
                  ${escaparHtml(
                    usuario.usuario_email ||
                      "Sin correo"
                  )}
                </span>

                <small>
                  ${escaparHtml(
                    usuario.plan_nombre
                  )}
                </small>
              </div>
            </div>

            <div class="admin-subscription-detail-grid">
              <div>
                <span>Estado</span>
                <strong>
                  ${obtenerEtiquetaEstado(
                    usuario.estado
                  )}
                </strong>
              </div>

              <div>
                <span>Precio</span>
                <strong>
                  ${formatearDinero(
                    usuario.plan_precio,
                    usuario.plan_moneda
                  )}
                </strong>
              </div>

              <div>
                <span>Inicio</span>
                <strong>
                  ${formatearFecha(
                    usuario.fecha_inicio
                  )}
                </strong>
              </div>

              <div>
                <span>Finalización</span>
                <strong>
                  ${formatearFecha(
                    usuario.fecha_fin
                  )}
                </strong>
              </div>

              <div>
                <span>Renovación</span>
                <strong>
                  ${
                    Number(
                      usuario.renovacion_automatica
                    ) === 1
                      ? "Automática"
                      : "Desactivada"
                  }
                </strong>
              </div>

              <div>
                <span>Proveedor</span>
                <strong>
                  ${escaparHtml(
                    usuario.proveedor
                  )}
                </strong>
              </div>

              <div>
                <span>Total pagado</span>
                <strong>
                  ${formatearDinero(
                    usuario.total_pagado,
                    usuario.plan_moneda
                  )}
                </strong>
              </div>

              <div>
                <span>ID Mercado Pago</span>
                <strong>
                  ${escaparHtml(
                    usuario.id_suscripcion_mp ||
                      "No disponible"
                  )}
                </strong>
              </div>
            </div>

            <div class="admin-subscription-payments">
              <h3>Historial de pagos</h3>
              ${pagosHtml}
            </div>
          </div>
        `,

        confirmButtonText: "Cerrar",
        confirmButtonColor:
          "#2f4f38",

        customClass: {
          popup: "yolia-modal",
        },
      });
    } catch (errorDetalle) {
      await Swal.fire({
        title:
          "No se pudo cargar",

        text:
          errorDetalle instanceof Error
            ? errorDetalle.message
            : "Ocurrió un problema inesperado.",

        icon: "error",

        confirmButtonColor:
          "#b85c50",
      });
    } finally {
      setCargandoAccion(null);
    }
  };

  const cambiarEstado = async (
    suscripcion: Suscripcion
  ): Promise<void> => {
    const resultado =
      await Swal.fire<
        EstadoSuscripcion
      >({
        title:
          "Cambiar estado",

        input: "select",

        inputOptions: {
          pendiente: "Pendiente",
          autorizada: "Autorizada",
          activa: "Activa",
          pausada: "Pausada",
          cancelada: "Cancelada",
          vencida: "Vencida",
        },

        inputValue:
          suscripcion.estado,

        showCancelButton: true,

        confirmButtonText:
          "Guardar estado",

        cancelButtonText:
          "Cancelar",

        confirmButtonColor:
          "#2f4f38",

        cancelButtonColor:
          "#8b948e",

        reverseButtons: true,

        inputValidator: (valor) => {
          if (!valor) {
            return "Selecciona un estado.";
          }

          return undefined;
        },
      });

    if (
      !resultado.isConfirmed ||
      !resultado.value
    ) {
      return;
    }

    try {
      setCargandoAccion(
        suscripcion.id_suscripcion
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/suscripciones/${suscripcion.id_suscripcion}/estado`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            estado: resultado.value,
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
            "No se pudo actualizar el estado."
        );
      }

      await recargarTodo();

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          "Estado actualizado",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
      });
    } catch (errorEstado) {
      await Swal.fire({
        title:
          "No se pudo actualizar",

        text:
          errorEstado instanceof Error
            ? errorEstado.message
            : "Ocurrió un problema inesperado.",

        icon: "error",

        confirmButtonColor:
          "#b85c50",
      });
    } finally {
      setCargandoAccion(null);
    }
  };

  const cambiarRenovacion = async (
    suscripcion: Suscripcion
  ): Promise<void> => {
    const activa =
      Number(
        suscripcion.renovacion_automatica
      ) === 1;

    const confirmacion =
      await Swal.fire({
        title: activa
          ? "¿Desactivar renovación?"
          : "¿Activar renovación?",

        text: activa
          ? "La suscripción dejará de renovarse automáticamente."
          : "La suscripción intentará renovarse automáticamente.",

        icon: "question",

        showCancelButton: true,

        confirmButtonText: activa
          ? "Desactivar"
          : "Activar",

        cancelButtonText:
          "Cancelar",

        confirmButtonColor:
          "#2f4f38",

        cancelButtonColor:
          "#8b948e",

        reverseButtons: true,
      });

    if (!confirmacion.isConfirmed) {
      return;
    }

    try {
      setCargandoAccion(
        suscripcion.id_suscripcion
      );

      const respuesta = await fetch(
        `${API_URL}/api/admin/suscripciones/${suscripcion.id_suscripcion}/renovacion`,
        {
          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            renovacion_automatica:
              activa ? 0 : 1,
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
            "No se pudo cambiar la renovación."
        );
      }

      await recargarTodo();

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          data.mensaje ||
          "Renovación actualizada",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
      });
    } catch (errorRenovacion) {
      await Swal.fire({
        title:
          "No se pudo actualizar",

        text:
          errorRenovacion instanceof Error
            ? errorRenovacion.message
            : "Ocurrió un problema inesperado.",

        icon: "error",

        confirmButtonColor:
          "#b85c50",
      });
    } finally {
      setCargandoAccion(null);
    }
  };

  return (
    <AdminLayout>
      <section className="admin-subscriptions-page">
        <header className="admin-dashboard-header">
          <div>
            <span className="admin-page-kicker">
              Gestión Premium
            </span>

            <h1>
              Suscripciones
            </h1>

            <p>
              Consulta planes, pagos, estados y
              renovaciones de los usuarios Premium.
            </p>
          </div>

          <button
            type="button"
            className="admin-secondary-btn"
            disabled={cargando}
            onClick={() => {
              void recargarTodo();
            }}
          >
            <RefreshCw
              size={17}
              className={
                cargando
                  ? "admin-spin"
                  : ""
              }
            />

            <span>
              Actualizar
            </span>
          </button>
        </header>

        <div className="admin-subscriptions-stats">
          <article className="admin-subscription-stat-card">
            <div>
              <CreditCard size={21} />
            </div>

            <span>
              <small>Total</small>
              <strong>
                {estadisticas.total}
              </strong>
            </span>
          </article>

          <article className="admin-subscription-stat-card success">
            <div>
              <CheckCircle2 size={21} />
            </div>

            <span>
              <small>Activas</small>
              <strong>
                {estadisticas.activas}
              </strong>
            </span>
          </article>

          <article className="admin-subscription-stat-card warning">
            <div>
              <Clock3 size={21} />
            </div>

            <span>
              <small>Pendientes</small>
              <strong>
                {estadisticas.pendientes}
              </strong>
            </span>
          </article>

          <article className="admin-subscription-stat-card">
            <div>
              <Repeat2 size={21} />
            </div>

            <span>
              <small>Renovación automática</small>
              <strong>
                {
                  estadisticas.renovacion_automatica
                }
              </strong>
            </span>
          </article>

          <article className="admin-subscription-stat-card money">
            <div>
              <CircleDollarSign size={21} />
            </div>

            <span>
              <small>Ingresos del mes</small>
              <strong>
                {formatearDinero(
                  estadisticas.ingresos_mes
                )}
              </strong>
            </span>
          </article>
        </div>

        <section className="admin-dashboard-card">
          <div className="admin-subscriptions-toolbar">
            <div className="admin-search-box">
              <Search size={18} />

              <input
                type="search"
                value={busqueda}
                onChange={(evento) =>
                  setBusqueda(
                    evento.target.value
                  )
                }
                placeholder="Buscar usuario, correo o ID..."
                aria-label="Buscar suscripción"
              />
            </div>

            <div className="admin-subscriptions-filters">
              <select
                value={filtroEstado}
                onChange={(evento) =>
                  setFiltroEstado(
                    evento.target.value
                  )
                }
              >
                <option value="">
                  Todos los estados
                </option>

                <option value="pendiente">
                  Pendientes
                </option>

                <option value="autorizada">
                  Autorizadas
                </option>

                <option value="activa">
                  Activas
                </option>

                <option value="pausada">
                  Pausadas
                </option>

                <option value="cancelada">
                  Canceladas
                </option>

                <option value="vencida">
                  Vencidas
                </option>
              </select>

              <select
                value={filtroRenovacion}
                onChange={(evento) =>
                  setFiltroRenovacion(
                    evento.target.value
                  )
                }
              >
                <option value="">
                  Toda renovación
                </option>

                <option value="1">
                  Automática
                </option>

                <option value="0">
                  Desactivada
                </option>
              </select>
            </div>
          </div>

          {cargando ? (
            <div className="admin-empty-state">
              <LoaderCircle
                size={34}
                className="admin-spin"
              />

              <h3>
                Cargando suscripciones
              </h3>

              <p>
                Consultando la información Premium.
              </p>
            </div>
          ) : error ? (
            <div className="admin-empty-state">
              <XCircle size={34} />

              <h3>
                No se pudieron cargar
              </h3>

              <p>{error}</p>

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => {
                  void recargarTodo();
                }}
              >
                <RefreshCw size={17} />
                Reintentar
              </button>
            </div>
          ) : suscripciones.length === 0 ? (
            <div className="admin-empty-state">
              <CreditCard size={34} />

              <h3>
                Sin suscripciones
              </h3>

              <p>
                Todavía no hay suscripciones con
                los filtros seleccionados.
              </p>
            </div>
          ) : (
            <div className="admin-subscriptions-table-wrapper">
              <table className="admin-subscriptions-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Plan</th>
                    <th>Estado</th>
                    <th>Periodo</th>
                    <th>Renovación</th>
                    <th>Pagado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {suscripciones.map(
                    (suscripcion) => {
                      const avatarUrl =
                        construirAvatarUrl(
                          suscripcion.usuario_avatar
                        );

                      const cargandoFila =
                        cargandoAccion ===
                        suscripcion.id_suscripcion;

                      return (
                        <tr
                          key={
                            suscripcion.id_suscripcion
                          }
                        >
                          <td>
                            <div className="admin-subscription-user">
                              {avatarUrl ? (
                                <img
                                  src={avatarUrl}
                                  alt={
                                    suscripcion.usuario_nombre
                                  }
                                />
                              ) : (
                                <span>
                                  {obtenerIniciales(
                                    suscripcion.usuario_nombre
                                  )}
                                </span>
                              )}

                              <div>
                                <strong>
                                  {
                                    suscripcion.usuario_nombre
                                  }
                                </strong>

                                <small>
                                  <UserRound
                                    size={13}
                                  />

                                  {suscripcion.usuario_email ||
                                    suscripcion.payer_email ||
                                    "Sin correo"}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="admin-subscription-plan">
                              <strong>
                                {
                                  suscripcion.plan_nombre
                                }
                              </strong>

                              <small>
                                {formatearDinero(
                                  suscripcion.plan_precio,
                                  suscripcion.plan_moneda
                                )}
                              </small>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`admin-subscription-status ${suscripcion.estado}`}
                            >
                              {obtenerEtiquetaEstado(
                                suscripcion.estado
                              )}
                            </span>
                          </td>

                          <td>
                            <div className="admin-subscription-period">
                              <span>
                                <CalendarDays
                                  size={13}
                                />

                                {formatearFecha(
                                  suscripcion.fecha_inicio
                                )}
                              </span>

                              <small>
                                hasta{" "}
                                {formatearFecha(
                                  suscripcion.fecha_fin
                                )}
                              </small>
                            </div>
                          </td>

                          <td>
                            <button
                              type="button"
                              className={`admin-renewal-button ${
                                Number(
                                  suscripcion.renovacion_automatica
                                ) === 1
                                  ? "active"
                                  : ""
                              }`}
                              disabled={cargandoFila}
                              onClick={() => {
                                void cambiarRenovacion(
                                  suscripcion
                                );
                              }}
                            >
                              <Repeat2 size={14} />

                              {Number(
                                suscripcion.renovacion_automatica
                              ) === 1
                                ? "Automática"
                                : "Desactivada"}
                            </button>
                          </td>

                          <td>
                            <div className="admin-subscription-paid">
                              <strong>
                                {formatearDinero(
                                  suscripcion.total_pagado,
                                  suscripcion.plan_moneda
                                )}
                              </strong>

                              <small>
                                {
                                  suscripcion.total_pagos
                                }{" "}
                                pago(s)
                              </small>
                            </div>
                          </td>

                          <td>
                            <div className="admin-subscription-actions">
                              <button
                                type="button"
                                title="Ver detalle"
                                disabled={cargandoFila}
                                onClick={() => {
                                  void verDetalle(
                                    suscripcion
                                  );
                                }}
                              >
                                {cargandoFila ? (
                                  <LoaderCircle
                                    size={16}
                                    className="admin-spin"
                                  />
                                ) : (
                                  <Eye size={16} />
                                )}
                              </button>

                              <button
                                type="button"
                                className="edit"
                                title="Cambiar estado"
                                disabled={cargandoFila}
                                onClick={() => {
                                  void cambiarEstado(
                                    suscripcion
                                  );
                                }}
                              >
                                <RefreshCw size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </AdminLayout>
  );
}