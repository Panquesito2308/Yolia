import {
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  GoogleLogin,
} from "@react-oauth/google";

import type {
  CredentialResponse,
} from "@react-oauth/google";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import Swal from "sweetalert2";

import "../styles/login.css";

/* =====================================================
   TIPOS
===================================================== */

interface Usuario {
  id_usuario: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  avatar: string | null;
  rol: string;
  es_premium: number | boolean;
  proveedor_auth?: string;
}

interface RespuestaLogin {
  mensaje: string;
  token: string;
  usuario: Usuario;
}

interface RespuestaServidor {
  mensaje?: string;
  message?: string;
  token?: string;
  usuario?: Usuario;
}

/* =====================================================
   CONFIGURACIÓN
===================================================== */

const API_URL =
  import.meta.env.VITE_API_URL;

/* =====================================================
   LEER RESPUESTA
===================================================== */

async function leerRespuesta(
  respuesta: Response
): Promise<RespuestaServidor> {
  const contentType =
    respuesta.headers.get(
      "content-type"
    );

  if (
    contentType?.includes(
      "application/json"
    )
  ) {
    return respuesta.json();
  }

  const texto =
    await respuesta.text();

  throw new Error(
    texto ||
      "El servidor devolvió una respuesta no válida."
  );
}

/* =====================================================
   COMPONENTE
===================================================== */

export default function Login() {
  const navigate =
    useNavigate();

  const [
    form,
    setForm,
  ] = useState({
    login: "",
    password: "",
  });

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    loadingGoogle,
    setLoadingGoogle,
  ] = useState(false);

  const [
    mostrarPassword,
    setMostrarPassword,
  ] = useState(false);

  /* ===================================================
     CAMBIAR CAMPOS
  =================================================== */

  const cambiarValor = (
    evento:
      ChangeEvent<HTMLInputElement>
  ): void => {
    const {
      name,
      value,
    } = evento.target;

    setForm(
      (
        formularioActual
      ) => ({
        ...formularioActual,
        [name]: value,
      })
    );
  };

  /* ===================================================
     GUARDAR SESIÓN
  =================================================== */

  const guardarSesion = (
    data: RespuestaLogin
  ): void => {
    localStorage.setItem(
      "token",
      data.token
    );

    localStorage.setItem(
      "usuario",
      JSON.stringify(
        data.usuario
      )
    );

    window.dispatchEvent(
      new Event(
        "sesionActualizada"
      )
    );
  };

  /* ===================================================
     REDIRECCIÓN SEGÚN ROL
  =================================================== */

  const redirigirUsuario = (
    usuario: Usuario
  ): void => {
    if (
      usuario.rol ===
      "admin"
    ) {
      navigate(
        "/admin",
        {
          replace: true,
        }
      );

      return;
    }

    if (
      usuario.rol ===
      "investigador"
    ) {
      navigate(
        "/investigador/revisiones",
        {
          replace: true,
        }
      );

      return;
    }

    navigate(
      "/perfil",
      {
        replace: true,
      }
    );
  };

  /* ===================================================
     BIENVENIDA
  =================================================== */

  const mostrarBienvenida =
    async (
      usuario: Usuario,
      mensaje: string
    ): Promise<void> => {
      await Swal.fire({
        title:
          `¡Bienvenido, ${usuario.nombre}!`,

        text: mensaje,

        icon:
          "success",

        confirmButtonText:
          "Continuar",

        confirmButtonColor:
          "#2f6f4f",
      });
    };

  /* ===================================================
     LOGIN TRADICIONAL
  =================================================== */

  const enviarFormulario =
    async (
      evento:
        FormEvent<HTMLFormElement>
    ): Promise<void> => {
      evento.preventDefault();

      if (
        loading ||
        loadingGoogle
      ) {
        return;
      }

      if (!API_URL) {
        await Swal.fire({
          title:
            "Configuración incompleta",

          text:
            "No está configurada la variable VITE_API_URL.",

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });

        return;
      }

      if (
        !form.login.trim() ||
        !form.password
      ) {
        await Swal.fire({
          title:
            "Campos incompletos",

          text:
            "Ingresa tu correo o teléfono y tu contraseña.",

          icon:
            "warning",

          confirmButtonColor:
            "#2f6f4f",
        });

        return;
      }

      try {
        setLoading(true);

        const respuesta =
          await fetch(
            `${API_URL}/api/auth/login`,
            {
              method:
                "POST",

              headers: {
                Accept:
                  "application/json",

                "Content-Type":
                  "application/json",

                "ngrok-skip-browser-warning":
                  "true",
              },

              body:
                JSON.stringify({
                  login:
                    form.login.trim(),

                  password:
                    form.password,
                }),
            }
          );

        const data =
          await leerRespuesta(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              data.message ||
              "No se pudo iniciar sesión."
          );
        }

        if (
          !data.token ||
          !data.usuario
        ) {
          throw new Error(
            "El servidor no devolvió los datos de sesión correctamente."
          );
        }

        const sesion:
          RespuestaLogin = {
          mensaje:
            data.mensaje ||
            "Inicio de sesión correcto.",

          token:
            data.token,

          usuario:
            data.usuario,
        };

        guardarSesion(
          sesion
        );

        await mostrarBienvenida(
          sesion.usuario,
          "Has iniciado sesión correctamente en Yolia."
        );

        redirigirUsuario(
          sesion.usuario
        );
      } catch (
        error: unknown
      ) {
        console.error(
          "Error en el login tradicional:",
          error
        );

        await Swal.fire({
          title:
            "No se pudo iniciar sesión",

          text:
            error instanceof Error
              ? error.message
              : "Ocurrió un problema inesperado.",

          icon:
            "error",

          confirmButtonText:
            "Aceptar",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setLoading(false);
      }
    };

  /* ===================================================
     LOGIN CON GOOGLE
  =================================================== */

  const iniciarSesionGoogle =
    async (
      credentialResponse:
        CredentialResponse
    ): Promise<void> => {
      if (
        loading ||
        loadingGoogle
      ) {
        return;
      }

      if (!API_URL) {
        await Swal.fire({
          title:
            "Configuración incompleta",

          text:
            "No está configurada la variable VITE_API_URL.",

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });

        return;
      }

      if (
        !credentialResponse
          .credential
      ) {
        await Swal.fire({
          title:
            "No se pudo iniciar sesión",

          text:
            "Google no devolvió una credencial válida.",

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });

        return;
      }

      try {
        setLoadingGoogle(
          true
        );

        const respuesta =
          await fetch(
            `${API_URL}/api/auth/google`,
            {
              method:
                "POST",

              headers: {
                Accept:
                  "application/json",

                "Content-Type":
                  "application/json",

                "ngrok-skip-browser-warning":
                  "true",
              },

              body:
                JSON.stringify({
                  credential:
                    credentialResponse
                      .credential,
                }),
            }
          );

        const data =
          await leerRespuesta(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              data.message ||
              "No se pudo iniciar sesión con Google."
          );
        }

        if (
          !data.token ||
          !data.usuario
        ) {
          throw new Error(
            "El servidor no devolvió los datos de sesión correctamente."
          );
        }

        const sesion:
          RespuestaLogin = {
          mensaje:
            data.mensaje ||
            "Inicio de sesión con Google correcto.",

          token:
            data.token,

          usuario:
            data.usuario,
        };

        guardarSesion(
          sesion
        );

        await mostrarBienvenida(
          sesion.usuario,
          "Has iniciado sesión con Google correctamente."
        );

        redirigirUsuario(
          sesion.usuario
        );
      } catch (
        error: unknown
      ) {
        console.error(
          "Error en el login con Google:",
          error
        );

        await Swal.fire({
          title:
            "No se pudo iniciar sesión",

          text:
            error instanceof Error
              ? error.message
              : "No se pudo iniciar sesión con Google.",

          icon:
            "error",

          confirmButtonText:
            "Aceptar",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setLoadingGoogle(
          false
        );
      }
    };

  const errorGoogle =
    async (): Promise<void> => {
      await Swal.fire({
        title:
          "Inicio de sesión cancelado",

        text:
          "No fue posible completar el inicio de sesión con Google.",

        icon:
          "error",

        confirmButtonColor:
          "#b6534c",
      });
    };

  const formularioDeshabilitado =
    loading ||
    loadingGoogle;

  /* ===================================================
     VISTA
  =================================================== */

  return (
    <main className="login-page">
      {/* ==========================================
          HERO
      ========================================== */}

      <section className="login-hero">
        <div className="login-hero-pattern" />

        <div className="login-hero-glow login-hero-glow-one" />

        <div className="login-hero-glow login-hero-glow-two" />

        <div className="login-container login-layout">
          <div className="login-hero-copy">
            <span className="login-badge">
              <ShieldCheck
                size={15}
              />

              Acceso seguro
            </span>

            <h1 className="login-title">
              Continúa explorando
              el conocimiento de
              Yolia
            </h1>

            <p className="login-subtitle">
              Inicia sesión para guardar
              plantas favoritas, administrar
              tu perfil, revisar tu plan y
              acceder a las funciones
              disponibles en tu cuenta.
            </p>

            <div className="login-benefits">
              <span>
                <Leaf
                  size={18}
                />

                Guarda tus plantas
                favoritas
              </span>

              <span>
                <Sparkles
                  size={18}
                />

                Accede a funciones
                personalizadas
              </span>

              <span>
                <ShieldCheck
                  size={18}
                />

                Administra tus datos
                de forma segura
              </span>
            </div>
          </div>

          {/* ======================================
              TARJETA
          ====================================== */}

          <section className="login-card">
            <div className="login-card-header">
              <div className="login-logo">
                <Leaf
                  size={28}
                />
              </div>

              <span>
                Bienvenido a Yolia
              </span>

              <h2>
                Iniciar sesión
              </h2>

              <p>
                Accede con Google o
                utiliza tus datos de
                registro.
              </p>
            </div>

            {/* GOOGLE */}

            <div className="login-google-wrapper">
              {loadingGoogle ? (
                <div className="login-google-loading">
                  <LoaderCircle
                    size={19}
                    className="login-spin"
                  />

                  Iniciando con Google...
                </div>
              ) : (
                <GoogleLogin
                  onSuccess={
                    iniciarSesionGoogle
                  }
                  onError={
                    errorGoogle
                  }
                  text="continue_with"
                  shape="pill"
                  size="large"
                  theme="outline"
                  width="100%"
                  useOneTap={false}
                />
              )}
            </div>

            {/* SEPARADOR */}

            <div className="login-separator">
              <span />

              <p>
                o continúa con correo
              </p>

              <span />
            </div>

            {/* FORMULARIO */}

            <form
              className="login-form"
              onSubmit={
                enviarFormulario
              }
            >
              <label>
                Correo o número de
                teléfono

                <div className="login-input-box">
                  <Mail
                    size={18}
                  />

                  <input
                    type="text"
                    name="login"
                    placeholder="ejemplo@correo.com"
                    value={
                      form.login
                    }
                    onChange={
                      cambiarValor
                    }
                    autoComplete="username"
                    disabled={
                      formularioDeshabilitado
                    }
                    required
                  />
                </div>
              </label>

              <label>
                Contraseña

                <div className="login-input-box">
                  <LockKeyhole
                    size={18}
                  />

                  <input
                    type={
                      mostrarPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    placeholder="Ingresa tu contraseña"
                    value={
                      form.password
                    }
                    onChange={
                      cambiarValor
                    }
                    autoComplete="current-password"
                    disabled={
                      formularioDeshabilitado
                    }
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    aria-label={
                      mostrarPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    disabled={
                      formularioDeshabilitado
                    }
                    onClick={() =>
                      setMostrarPassword(
                        (
                          estadoActual
                        ) =>
                          !estadoActual
                      )
                    }
                  >
                    {mostrarPassword ? (
                      <EyeOff
                        size={18}
                      />
                    ) : (
                      <Eye
                        size={18}
                      />
                    )}
                  </button>
                </div>
              </label>

              <div className="login-forgot">
                <Link to="/forgot-password">
                  ¿Olvidaste tu
                  contraseña?
                </Link>
              </div>

              <button
                type="submit"
                className="login-submit-button"
                disabled={
                  formularioDeshabilitado
                }
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="login-spin"
                    />

                    Iniciando sesión...
                  </>
                ) : (
                  <>
                    Iniciar sesión

                    <ArrowRight
                      size={18}
                    />
                  </>
                )}
              </button>
            </form>

            <p className="login-register-text">
              ¿Aún no tienes cuenta?

              <Link to="/register">
                Crear una cuenta
              </Link>
            </p>

            <div className="login-security-note">
              <ShieldCheck
                size={16}
              />

              <span>
                Tus datos se envían de
                forma segura.
              </span>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}