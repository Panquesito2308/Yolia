import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  BadgeCheck,
  Bot,
  Check,
  Clock3,
  CreditCard,
  Crown,
  History,
  Leaf,
  LoaderCircle,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
  Zap,
} from "lucide-react";

import Swal from "sweetalert2";

import { API_URL } from "../config/api";

import {
  obtenerToken,
  obtenerUsuarioSesion,
} from "../utils/auth";

import "../styles/premium.css";

/* =====================================================
   TIPOS
===================================================== */

type EstadoSuscripcion =
  | "pendiente"
  | "autorizada"
  | "activa"
  | "pausada"
  | "cancelada"
  | "vencida";

type Plan = {
  id_plan: number;
  id_precio_stripe?: string | null;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  moneda: string;
  duracion_dias: number;
  escaneos_ilimitados:
    | number
    | boolean;
  sin_anuncios:
    | number
    | boolean;
  ia_premium:
    | number
    | boolean;
  activo:
    | number
    | boolean;
};

type Suscripcion = {
  id_suscripcion: number;
  id_usuario?: number;
  id_plan: number;

  proveedor: string;

  id_cliente_stripe?:
    | string
    | null;

  id_precio_stripe?:
    | string
    | null;

  id_suscripcion_stripe?:
    | string
    | null;

  estado: EstadoSuscripcion;

  fecha_inicio:
    | string
    | null;

  fecha_fin:
    | string
    | null;

  renovacion_automatica:
    | number
    | boolean;

  customer_email?:
    | string
    | null;

  plan: string;
  descripcion:
    | string
    | null;

  precio:
    | string
    | number;

  moneda: string;
  duracion_dias: number;

  escaneos_ilimitados?:
    | number
    | boolean;

  sin_anuncios?:
    | number
    | boolean;

  ia_premium?:
    | number
    | boolean;
};

type RespuestaSuscripcion = {
  premium: boolean;
  suscripcion:
    | Suscripcion
    | null;
  mensaje?: string;
};

type RespuestaCrearSuscripcion = {
  mensaje?: string;
  id_suscripcion?: number;
  id_sesion_checkout?: string;
  enlace_pago?: string;
  url?: string;
};

type RespuestaPortal = {
  mensaje?: string;
  url?: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
  fecha_fin?: string | null;
};

/* =====================================================
   FUNCIONES AUXILIARES
===================================================== */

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

const formatearPrecio = (
  precio: string | number,
  moneda: string
): string => {
  const monto =
    Number(precio);

  return new Intl.NumberFormat(
    "es-MX",
    {
      style: "currency",

      currency:
        moneda || "MXN",

      minimumFractionDigits: 0,

      maximumFractionDigits: 2,
    }
  ).format(
    Number.isNaN(monto)
      ? 0
      : monto
  );
};

const formatearFecha = (
  fecha: string | null
): string => {
  if (!fecha) {
    return "No disponible";
  }

  const fechaConvertida =
    new Date(fecha);

  if (
    Number.isNaN(
      fechaConvertida.getTime()
    )
  ) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat(
    "es-MX",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  ).format(fechaConvertida);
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

/* =====================================================
   COMPONENTE PRINCIPAL
===================================================== */

export default function Premium() {
  const token =
    obtenerToken();

  const usuario =
    obtenerUsuarioSesion();

  const [
    planes,
    setPlanes,
  ] = useState<Plan[]>([]);

  const [
    suscripcion,
    setSuscripcion,
  ] =
    useState<Suscripcion | null>(
      null
    );

  const [
    esPremium,
    setEsPremium,
  ] = useState(false);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    procesandoPlan,
    setProcesandoPlan,
  ] =
    useState<number | null>(
      null
    );

  const [
    cancelando,
    setCancelando,
  ] = useState(false);

  const [
    reactivando,
    setReactivando,
  ] = useState(false);

  const [
    abriendoPortal,
    setAbriendoPortal,
  ] = useState(false);

  /* ===================================================
     CARGAR PLANES Y SUSCRIPCIÓN
  =================================================== */

  const cargarInformacion =
    useCallback(
      async (): Promise<void> => {
        try {
          setLoading(true);

          const respuestaPlanes =
            await fetch(
              `${API_URL}/api/premium/planes`,
              {
                method: "GET",
                cache: "no-store",
              }
            );

          const planesData =
            await leerRespuesta<
              Plan[] | RespuestaApi
            >(respuestaPlanes);

          if (
            !respuestaPlanes.ok
          ) {
            const error =
              planesData as RespuestaApi;

            throw new Error(
              error.mensaje ||
                error.message ||
                "No se pudieron cargar los planes."
            );
          }

          setPlanes(
            Array.isArray(
              planesData
            )
              ? planesData
              : []
          );

          if (!token) {
            setSuscripcion(null);
            setEsPremium(false);

            return;
          }

          const respuestaSuscripcion =
            await fetch(
              `${API_URL}/api/premium/mi-suscripcion`,
              {
                method: "GET",

                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },

                cache: "no-store",
              }
            );

          const suscripcionData =
            await leerRespuesta<RespuestaSuscripcion>(
              respuestaSuscripcion
            );

          if (
            !respuestaSuscripcion.ok
          ) {
            throw new Error(
              suscripcionData.mensaje ||
                "No se pudo consultar tu suscripción."
            );
          }

          setEsPremium(
            suscripcionData.premium ===
              true
          );

          setSuscripcion(
            suscripcionData.suscripcion ||
              null
          );
        } catch (error) {
          console.error(
            "Error al cargar Premium:",
            error
          );

          await Swal.fire({
            title:
              "No se pudo cargar Premium",

            text:
              error instanceof Error
                ? error.message
                : "Ocurrió un problema inesperado.",

            icon: "error",

            confirmButtonColor:
              "#315f4e",
          });
        } finally {
          setLoading(false);
        }
      },
      [token]
    );

  useEffect(() => {
    void cargarInformacion();
  }, [cargarInformacion]);

  const planPrincipal =
    planes[0] || null;

  const suscripcionPendiente =
    suscripcion?.estado ===
    "pendiente";

  const suscripcionPausada =
    suscripcion?.estado ===
    "pausada";

  const renovacionAutomatica =
    Number(
      suscripcion
        ?.renovacion_automatica
    ) === 1;

  const puedeSuscribirse =
    !esPremium &&
    Boolean(planPrincipal);

  /* ===================================================
     CREAR CHECKOUT DE STRIPE
  =================================================== */

  const suscribirse = async (
    idPlan: number
  ): Promise<void> => {
    if (!token) {
      const resultado =
        await Swal.fire({
          title: "Inicia sesión",

          text:
            "Necesitas iniciar sesión para contratar Yolia Premium.",

          icon: "info",

          showCancelButton: true,

          confirmButtonText:
            "Iniciar sesión",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#315f4e",
        });

      if (
        resultado.isConfirmed
      ) {
        window.location.href =
          "/login";
      }

      return;
    }

    try {
      setProcesandoPlan(idPlan);

      const respuesta =
        await fetch(
          `${API_URL}/api/premium/crear-suscripcion`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify({
              id_plan: idPlan,
            }),
          }
        );

      const data =
        await leerRespuesta<RespuestaCrearSuscripcion>(
          respuesta
        );

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            "No se pudo iniciar la suscripción."
        );
      }

      const enlaceCheckout =
        data.url ||
        data.enlace_pago;

      if (!enlaceCheckout) {
        throw new Error(
          "Stripe no devolvió la URL de Checkout."
        );
      }

      window.location.href =
        enlaceCheckout;
    } catch (error) {
      await Swal.fire({
        title:
          "No se pudo iniciar el pago",

        text:
          error instanceof Error
            ? error.message
            : "Ocurrió un problema inesperado.",

        icon: "error",

        confirmButtonColor:
          "#b6534c",
      });
    } finally {
      setProcesandoPlan(null);
    }
  };

  /* ===================================================
     CANCELAR RENOVACIÓN
  =================================================== */

  const cancelarSuscripcion =
    async (): Promise<void> => {
      if (!token) {
        return;
      }

      const confirmacion =
        await Swal.fire({
          title:
            "¿Cancelar renovación?",

          text:
            "Tu suscripción no se renovará automáticamente. Conservarás Premium hasta que termine el periodo pagado.",

          icon: "warning",

          showCancelButton: true,

          confirmButtonText:
            "Sí, cancelar renovación",

          cancelButtonText:
            "Conservar Premium",

          confirmButtonColor:
            "#b6534c",

          cancelButtonColor:
            "#315f4e",

          reverseButtons: true,
        });

      if (
        !confirmacion.isConfirmed
      ) {
        return;
      }

      try {
        setCancelando(true);

        const respuesta =
          await fetch(
            `${API_URL}/api/premium/cancelar`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await leerRespuesta<RespuestaApi>(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo cancelar la renovación."
          );
        }

        await Swal.fire({
          title:
            "Renovación cancelada",

          text:
            data.mensaje ||
            "La renovación automática fue cancelada.",

          icon: "success",

          confirmButtonColor:
            "#315f4e",
        });

        await cargarInformacion();
      } catch (error) {
        await Swal.fire({
          title:
            "No se pudo cancelar",

          text:
            error instanceof Error
              ? error.message
              : "Ocurrió un problema inesperado.",

          icon: "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setCancelando(false);
      }
    };

  /* ===================================================
     REACTIVAR RENOVACIÓN
  =================================================== */

  const reactivarRenovacion =
    async (): Promise<void> => {
      if (!token) {
        return;
      }

      const confirmacion =
        await Swal.fire({
          title:
            "¿Reactivar renovación?",

          text:
            "Tu suscripción volverá a renovarse automáticamente al terminar el periodo actual.",

          icon: "question",

          showCancelButton: true,

          confirmButtonText:
            "Sí, reactivar",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#315f4e",
        });

      if (
        !confirmacion.isConfirmed
      ) {
        return;
      }

      try {
        setReactivando(true);

        const respuesta =
          await fetch(
            `${API_URL}/api/premium/reactivar`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await leerRespuesta<RespuestaApi>(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo reactivar la renovación."
          );
        }

        await Swal.fire({
          title:
            "Renovación reactivada",

          text:
            data.mensaje ||
            "Tu suscripción volverá a renovarse automáticamente.",

          icon: "success",

          confirmButtonColor:
            "#315f4e",
        });

        await cargarInformacion();
      } catch (error) {
        await Swal.fire({
          title:
            "No se pudo reactivar",

          text:
            error instanceof Error
              ? error.message
              : "Ocurrió un problema inesperado.",

          icon: "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setReactivando(false);
      }
    };

  /* ===================================================
     PORTAL DE STRIPE
  =================================================== */

  const abrirPortalStripe =
    async (): Promise<void> => {
      if (!token) {
        return;
      }

      try {
        setAbriendoPortal(true);

        const respuesta =
          await fetch(
            `${API_URL}/api/premium/portal`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await leerRespuesta<RespuestaPortal>(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo abrir el portal de Stripe."
          );
        }

        if (!data.url) {
          throw new Error(
            "Stripe no devolvió la URL del portal."
          );
        }

        window.location.href =
          data.url;
      } catch (error) {
        await Swal.fire({
          title:
            "No se pudo abrir Stripe",

          text:
            error instanceof Error
              ? error.message
              : "Ocurrió un problema inesperado.",

          icon: "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setAbriendoPortal(false);
      }
    };

  /* ===================================================
     DESPLAZAMIENTO A PLANES
  =================================================== */

  const irAPlanes =
    (): void => {
      document
        .getElementById(
          "premium-plan"
        )
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    };

  /* ===================================================
     PANTALLA DE CARGA
  =================================================== */

  if (loading) {
    return (
      <main className="premium-page">
        <section className="premium-loading">
          <LoaderCircle
            size={42}
            className="premium-spin"
          />

          <h2>
            Cargando Yolia Premium
          </h2>

          <p>
            Consultando los planes
            disponibles.
          </p>
        </section>
      </main>
    );
  }

  /* ===================================================
     VISTA PRINCIPAL
  =================================================== */

  return (
    <main className="premium-page">
      {/* ==========================================
          HERO
      ========================================== */}

      <section className="premium-hero">
        <div className="premium-hero-circle premium-circle-one" />

        <div className="premium-hero-circle premium-circle-two" />

        <div className="premium-hero-copy">
          <span className="premium-kicker">
            <Crown size={16} />
            Yolia Premium
          </span>

          <h1>
            Todo el poder de Yolia,
            sin límites.
          </h1>

          <p>
            Identifica plantas,
            consulta información
            confiable y utiliza las
            herramientas inteligentes
            de Yolia con una experiencia
            más completa.
          </p>

          <div className="premium-hero-actions">
            {puedeSuscribirse && (
              <button
                type="button"
                className="premium-hero-primary"
                onClick={irAPlanes}
              >
                <Crown size={18} />

                {suscripcionPendiente
                  ? "Reintentar suscripción"
                  : "Obtener Premium"}
              </button>
            )}

            <button
              type="button"
              className="premium-hero-secondary"
              onClick={() => {
                document
                  .getElementById(
                    "premium-comparison"
                  )
                  ?.scrollIntoView({
                    behavior:
                      "smooth",
                  });
              }}
            >
              Ver beneficios
            </button>
          </div>

          {usuario && (
            <div className="premium-user-status">
              {esPremium ? (
                <>
                  <BadgeCheck
                    size={19}
                  />

                  <span>
                    Tu cuenta Premium
                    está activa
                  </span>
                </>
              ) : suscripcionPendiente ? (
                <>
                  <Clock3
                    size={19}
                  />

                  <span>
                    Tu suscripción está
                    pendiente de confirmación
                  </span>
                </>
              ) : suscripcionPausada ? (
                <>
                  <RefreshCw
                    size={19}
                  />

                  <span>
                    Tu suscripción requiere
                    atención
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck
                    size={19}
                  />

                  <span>
                    Actualmente utilizas
                    el plan gratuito
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="premium-hero-card">
          <div className="premium-hero-card-icon">
            <Crown size={31} />
          </div>

          <span>
            Yolia Premium
          </span>

          <strong>
            {planPrincipal
              ? formatearPrecio(
                  planPrincipal.precio,
                  planPrincipal.moneda
                )
              : "$79"}
          </strong>

          <small>
            por mes
          </small>
        </div>
      </section>

      {/* ==========================================
          SUSCRIPCIÓN PENDIENTE
      ========================================== */}

      {!esPremium &&
        suscripcionPendiente && (
          <section className="premium-current-plan">
            <div className="premium-current-icon">
              <Clock3 size={31} />
            </div>

            <div className="premium-current-content">
              <span>
                Confirmación pendiente
              </span>

              <h2>
                Stripe está procesando tu
                suscripción
              </h2>

              <p>
                Tu cuenta todavía aparece
                como gratuita porque Yolia
                está esperando la
                confirmación final del
                pago.
              </p>

              <div className="premium-current-details">
                <div>
                  <small>
                    Estado
                  </small>

                  <strong>
                    Pendiente
                  </strong>
                </div>

                <div>
                  <small>
                    Plan
                  </small>

                  <strong>
                    {suscripcion?.plan ||
                      "Yolia Premium"}
                  </strong>
                </div>

                <div>
                  <small>
                    Proveedor
                  </small>

                  <strong>
                    Stripe
                  </strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="premium-cancel-button"
              onClick={() => {
                void cargarInformacion();
              }}
            >
              <RefreshCw size={17} />

              Verificar estado
            </button>
          </section>
        )}

      {/* ==========================================
          SUSCRIPCIÓN ACTIVA
      ========================================== */}

      {esPremium &&
      suscripcion ? (
        <section className="premium-current-plan">
          <div className="premium-current-icon">
            <Crown size={31} />
          </div>

          <div className="premium-current-content">
            <span>
              Tu suscripción
            </span>

            <h2>
              {suscripcion.plan}
            </h2>

            <p>
              Tu cuenta tiene acceso a
              todas las funciones Premium
              de Yolia.
            </p>

            <div className="premium-current-details">
              <div>
                <small>
                  Estado
                </small>

                <strong>
                  {obtenerEtiquetaEstado(
                    suscripcion.estado
                  )}
                </strong>
              </div>

              <div>
                <small>
                  Fecha de inicio
                </small>

                <strong>
                  {formatearFecha(
                    suscripcion.fecha_inicio
                  )}
                </strong>
              </div>

              <div>
                <small>
                  {renovacionAutomatica
                    ? "Próxima renovación"
                    : "Acceso disponible hasta"}
                </small>

                <strong>
                  {formatearFecha(
                    suscripcion.fecha_fin
                  )}
                </strong>
              </div>
            </div>
          </div>

          <div className="premium-subscription-actions">
            {renovacionAutomatica ? (
              <button
                type="button"
                className="premium-cancel-button"
                disabled={
                  cancelando ||
                  reactivando ||
                  abriendoPortal
                }
                onClick={() => {
                  void cancelarSuscripcion();
                }}
              >
                {cancelando ? (
                  <LoaderCircle
                    size={17}
                    className="premium-spin"
                  />
                ) : (
                  <X size={17} />
                )}

                {cancelando
                  ? "Cancelando..."
                  : "Cancelar renovación"}
              </button>
            ) : (
              <button
                type="button"
                className="premium-reactivate-button"
                disabled={
                  cancelando ||
                  reactivando ||
                  abriendoPortal
                }
                onClick={() => {
                  void reactivarRenovacion();
                }}
              >
                {reactivando ? (
                  <LoaderCircle
                    size={17}
                    className="premium-spin"
                  />
                ) : (
                  <RefreshCw
                    size={17}
                  />
                )}

                {reactivando
                  ? "Reactivando..."
                  : "Reactivar renovación"}
              </button>
            )}

            <button
              type="button"
              className="premium-portal-button"
              disabled={
                cancelando ||
                reactivando ||
                abriendoPortal
              }
              onClick={() => {
                void abrirPortalStripe();
              }}
            >
              {abriendoPortal ? (
                <LoaderCircle
                  size={17}
                  className="premium-spin"
                />
              ) : (
                <CreditCard
                  size={17}
                />
              )}

              {abriendoPortal
                ? "Abriendo..."
                : "Administrar suscripción"}
            </button>
          </div>
        </section>
      ) : null}

      {/* ==========================================
          COMPARACIÓN
      ========================================== */}

      <section
        id="premium-comparison"
        className="premium-comparison-section"
      >
        <div className="premium-section-heading">
          <span>
            Compara los planes
          </span>

          <h2>
            Gratis o Premium:
            tú eliges
          </h2>

          <p>
            Empieza sin costo y mejora
            tu experiencia cuando lo
            necesites.
          </p>
        </div>

        <div className="premium-comparison-table">
          <div className="premium-comparison-head">
            <span>
              Función
            </span>

            <strong>
              Gratis
            </strong>

            <strong className="premium-comparison-highlight">
              <Crown size={16} />
              Premium
            </strong>
          </div>

          <ComparisonRow
            nombre="Escaneos"
            gratis="Limitados"
            premium="Ilimitados"
          />

          <ComparisonRow
            nombre="Inteligencia artificial"
            gratis="Básica"
            premium="Completa"
          />

          <ComparisonRow
            nombre="Anuncios"
            gratis="Sí"
            premium="Sin anuncios"
            gratisNegativo
          />

          <ComparisonRow
            nombre="Historial"
            gratis="Básico"
            premium="Completo"
          />

          <ComparisonRow
            nombre="Próximas funciones"
            gratis="No incluido"
            premium="Acceso anticipado"
            gratisNegativo
          />
        </div>
      </section>

      {/* ==========================================
          BENEFICIOS
      ========================================== */}

      <section className="premium-benefits-section">
        <div className="premium-section-heading">
          <span>
            Beneficios Premium
          </span>

          <h2>
            Una experiencia más
            completa
          </h2>

          <p>
            Herramientas pensadas para
            aprovechar al máximo Yolia.
          </p>
        </div>

        <div className="premium-benefit-grid">
          <BenefitCard
            icon={
              <Bot size={25} />
            }
            titulo="IA Premium"
            descripcion="Obtén consultas más completas y respuestas inteligentes sobre plantas medicinales."
          />

          <BenefitCard
            icon={
              <ScanLine
                size={25}
              />
            }
            titulo="Escaneos ilimitados"
            descripcion="Identifica todas las plantas que necesites sin preocuparte por límites."
          />

          <BenefitCard
            icon={
              <Zap size={25} />
            }
            titulo="Sin anuncios"
            descripcion="Disfruta una experiencia limpia, rápida y sin interrupciones."
          />

          <BenefitCard
            icon={
              <History
                size={25}
              />
            }
            titulo="Historial completo"
            descripcion="Consulta tus identificaciones y actividades anteriores cuando lo necesites."
          />
        </div>
      </section>

      {/* ==========================================
          PLAN PREMIUM
      ========================================== */}

      {!esPremium &&
        planPrincipal && (
          <section
            id="premium-plan"
            className="premium-plan-section"
          >
            <div className="premium-plan-card">
              <div className="premium-plan-top">
                <div className="premium-plan-icon">
                  <Crown size={31} />
                </div>

                <span className="premium-plan-badge">
                  <Sparkles
                    size={14}
                  />

                  Recomendado
                </span>
              </div>

              <h2>
                {planPrincipal.nombre}
              </h2>

              <p className="premium-plan-description">
                {planPrincipal.descripcion ||
                  "Acceso completo a todas las funciones Premium de Yolia."}
              </p>

              <div className="premium-plan-price">
                <strong>
                  {formatearPrecio(
                    planPrincipal.precio,
                    planPrincipal.moneda
                  )}
                </strong>

                <span>
                  al mes
                </span>
              </div>

              <div className="premium-plan-benefits">
                <div>
                  <Check size={17} />

                  Inteligencia artificial
                  Premium
                </div>

                <div>
                  <Check size={17} />

                  Escaneos ilimitados
                </div>

                <div>
                  <Check size={17} />

                  Experiencia sin anuncios
                </div>

                <div>
                  <Check size={17} />

                  Historial completo
                </div>

                <div>
                  <Check size={17} />

                  Acceso a próximas
                  funciones
                </div>
              </div>

              <button
                type="button"
                className="premium-subscribe-button"
                disabled={
                  procesandoPlan ===
                  planPrincipal.id_plan
                }
                onClick={() => {
                  void suscribirse(
                    planPrincipal.id_plan
                  );
                }}
              >
                {procesandoPlan ===
                planPrincipal.id_plan ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="premium-spin"
                    />

                    Preparando Stripe...
                  </>
                ) : (
                  <>
                    <Crown size={18} />

                    {suscripcionPendiente
                      ? "Reintentar pago"
                      : "Suscribirme ahora"}
                  </>
                )}
              </button>

              <small>
                Puedes cancelar la
                renovación cuando quieras.
              </small>
            </div>
          </section>
        )}

      {/* ==========================================
          SEGURIDAD
      ========================================== */}

      <section className="premium-security">
        <div className="premium-security-icon">
          <ShieldCheck
            size={28}
          />
        </div>

        <div>
          <span>
            Pago seguro
          </span>

          <h3>
            Procesado mediante Stripe
          </h3>

          <p>
            Yolia no almacena los datos
            de tu tarjeta. Stripe procesa
            el pago y la renovación de
            forma segura.
          </p>
        </div>

        <div className="premium-payment-brand">
          Stripe
        </div>
      </section>
    </main>
  );
}

/* =====================================================
   FILA DE COMPARACIÓN
===================================================== */

type ComparisonRowProps = {
  nombre: string;
  gratis: string;
  premium: string;
  gratisNegativo?: boolean;
};

function ComparisonRow({
  nombre,
  gratis,
  premium,
  gratisNegativo = false,
}: ComparisonRowProps) {
  return (
    <div className="premium-comparison-row">
      <strong>
        {nombre}
      </strong>

      <span
        className={
          gratisNegativo
            ? "negative"
            : ""
        }
      >
        {gratisNegativo ? (
          <XCircle size={17} />
        ) : (
          <Leaf size={17} />
        )}

        {gratis}
      </span>

      <span className="premium-comparison-value">
        <Check size={17} />
        {premium}
      </span>
    </div>
  );
}

/* =====================================================
   TARJETA DE BENEFICIO
===================================================== */

type BenefitCardProps = {
  icon: React.ReactNode;
  titulo: string;
  descripcion: string;
};

function BenefitCard({
  icon,
  titulo,
  descripcion,
}: BenefitCardProps) {
  return (
    <article className="premium-benefit-card">
      <div>
        {icon}
      </div>

      <h3>
        {titulo}
      </h3>

      <p>
        {descripcion}
      </p>
    </article>
  );
}