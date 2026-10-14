import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Crown,
  LoaderCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import { API_URL } from "../config/api";
import { obtenerToken } from "../utils/auth";

import "../styles/premium-resultado.css";

type EstadoVista =
  | "cargando"
  | "exito"
  | "cancelado"
  | "pendiente"
  | "error";

type Suscripcion = {
  id_suscripcion: number;
  estado: string;
  plan: string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  renovacion_automatica: number | boolean;
};

type RespuestaSuscripcion = {
  premium: boolean;
  suscripcion: Suscripcion | null;
  mensaje?: string;
};

const esperar = (
  milisegundos: number
): Promise<void> => {
  return new Promise((resolve) => {
    window.setTimeout(
      resolve,
      milisegundos
    );
  });
};

export default function PremiumResultado() {
  const [searchParams] =
    useSearchParams();

  const token = obtenerToken();

  const pagoExitoso =
    searchParams.get("success") ===
    "true";

  const pagoCancelado =
    searchParams.get("cancel") ===
    "true";

  const sessionId =
    searchParams.get("session_id");

  const [
    estado,
    setEstado,
  ] = useState<EstadoVista>(
    pagoCancelado
      ? "cancelado"
      : "cargando"
  );

  const [
    suscripcion,
    setSuscripcion,
  ] = useState<Suscripcion | null>(
    null
  );

  const [
    mensaje,
    setMensaje,
  ] = useState(
    "Estamos verificando tu suscripción."
  );

  const consultarSuscripcion =
    useCallback(
      async (): Promise<boolean> => {
        if (!token) {
          setEstado("error");
          setMensaje(
            "No encontramos una sesión activa. Inicia sesión nuevamente."
          );

          return false;
        }

        const respuesta = await fetch(
          `${API_URL}/api/premium/mi-suscripcion`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        let data: RespuestaSuscripcion;

        try {
          data =
            (await respuesta.json()) as RespuestaSuscripcion;
        } catch {
          data = {
            premium: false,
            suscripcion: null,
          };
        }

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo consultar la suscripción."
          );
        }

        setSuscripcion(
          data.suscripcion
        );

        if (data.premium) {
          setEstado("exito");
          setMensaje(
            "Tu cuenta Premium ya está activa."
          );

          const usuarioGuardado =
            localStorage.getItem(
              "usuario"
            );

          if (usuarioGuardado) {
            try {
              const usuario =
                JSON.parse(
                  usuarioGuardado
                );

              localStorage.setItem(
                "usuario",
                JSON.stringify({
                  ...usuario,
                  es_premium: 1,
                })
              );
            } catch {
              // No interrumpe la vista.
            }
          }

          return true;
        }

        return false;
      },
      [token]
    );

  const verificarEstado =
    useCallback(
      async (): Promise<void> => {
        if (pagoCancelado) {
          setEstado("cancelado");
          setMensaje(
            "El proceso de pago fue cancelado. No se realizó ningún cargo."
          );

          return;
        }

        if (!pagoExitoso) {
          setEstado("error");
          setMensaje(
            "No se recibió un resultado válido de Stripe."
          );

          return;
        }

        setEstado("cargando");
        setMensaje(
          "El pago fue recibido. Estamos confirmando tu acceso Premium."
        );

        try {
          const intentos = 8;

          for (
            let intento = 1;
            intento <= intentos;
            intento += 1
          ) {
            const activada =
              await consultarSuscripcion();

            if (activada) {
              return;
            }

            if (intento < intentos) {
              setMensaje(
                `Pago recibido. Sincronizando Premium (${intento}/${intentos})...`
              );

              await esperar(2000);
            }
          }

          setEstado("pendiente");
          setMensaje(
            "El pago fue exitoso, pero Stripe todavía está confirmando la suscripción."
          );
        } catch (error) {
          console.error(
            "Error al verificar Premium:",
            error
          );

          setEstado("error");
          setMensaje(
            error instanceof Error
              ? error.message
              : "No se pudo verificar la suscripción."
          );
        }
      },
      [
        pagoCancelado,
        pagoExitoso,
        consultarSuscripcion,
      ]
    );

  useEffect(() => {
    void verificarEstado();
  }, [verificarEstado]);

  return (
    <main className="premium-result-page">
      <section
        className={`premium-result-card ${estado}`}
      >
        <div className="premium-result-icon">
          {estado === "cargando" && (
            <LoaderCircle
              size={46}
              className="premium-result-spin"
            />
          )}

          {estado === "exito" && (
            <CheckCircle2
              size={50}
            />
          )}

          {estado === "cancelado" && (
            <XCircle size={50} />
          )}

          {estado === "pendiente" && (
            <Clock3 size={50} />
          )}

          {estado === "error" && (
            <XCircle size={50} />
          )}
        </div>

        <span className="premium-result-kicker">
          <Crown size={16} />
          Yolia Premium
        </span>

        <h1>
          {estado === "cargando" &&
            "Confirmando tu suscripción"}

          {estado === "exito" &&
            "¡Ya eres Premium!"}

          {estado === "cancelado" &&
            "Pago cancelado"}

          {estado === "pendiente" &&
            "Confirmación pendiente"}

          {estado === "error" &&
            "No pudimos verificarlo"}
        </h1>

        <p>{mensaje}</p>

        {sessionId && (
          <small className="premium-session-id">
            Sesión: {sessionId}
          </small>
        )}

        {estado === "exito" &&
          suscripcion && (
            <div className="premium-result-summary">
              <div>
                <span>Plan</span>
                <strong>
                  {suscripcion.plan ||
                    "Yolia Premium"}
                </strong>
              </div>

              <div>
                <span>Estado</span>
                <strong>
                  Activa
                </strong>
              </div>

              <div>
                <span>Renovación</span>
                <strong>
                  {Number(
                    suscripcion.renovacion_automatica
                  ) === 1
                    ? "Automática"
                    : "Desactivada"}
                </strong>
              </div>
            </div>
          )}

        <div className="premium-result-actions">
          {(estado === "pendiente" ||
            estado === "error") && (
            <button
              type="button"
              className="premium-result-retry"
              onClick={() => {
                void verificarEstado();
              }}
            >
              <RefreshCw size={17} />
              Verificar otra vez
            </button>
          )}

          {estado === "exito" ? (
            <Link
              to="/perfil"
              className="premium-result-primary"
            >
              Ir a mi perfil
              <ArrowRight size={17} />
            </Link>
          ) : (
            <Link
              to="/premium"
              className="premium-result-primary"
            >
              Volver a Premium
              <ArrowRight size={17} />
            </Link>
          )}

          <Link
            to="/"
            className="premium-result-secondary"
          >
            Ir al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}