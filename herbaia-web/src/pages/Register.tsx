import { useState } from "react";
import type {
  ChangeEvent,
  FocusEvent,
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
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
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

import {
  API_URL,
} from "../config/api";

import "../styles/register.css";

/* =====================================================
   TIPOS
===================================================== */

type FormRegistro = {
  nombre: string;
  email: string;
  telefono: string;
  password: string;
  confirmarPassword: string;
};

type ErroresRegistro =
  Partial<
    Record<
      keyof FormRegistro,
      string
    >
  >;

type UsuarioSesion = {
  id_usuario: number;
  nombre: string;
  email: string;
  rol: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
  token?: string;
  usuario?: UsuarioSesion;
};

/* =====================================================
   CONFIGURACIÓN
===================================================== */

const formularioInicial:
  FormRegistro = {
  nombre: "",
  email: "",
  telefono: "",
  password: "",
  confirmarPassword: "",
};

const REGEX_NOMBRE =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.'-]+$/;

const REGEX_EMAIL =
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const REGEX_TELEFONO =
  /^\d{10}$/;

/* =====================================================
   UTILIDADES
===================================================== */

const limpiarEspacios = (
  valor: string
): string =>
  valor
    .replace(/\s+/g, " ")
    .trim();

const leerRespuesta = async (
  respuesta: Response
): Promise<RespuestaApi> => {
  try {
    return await respuesta.json();
  } catch {
    return {};
  }
};

/* =====================================================
   COMPONENTE
===================================================== */

export default function Register() {
  const navigate =
    useNavigate();

  const [
    form,
    setForm,
  ] =
    useState<FormRegistro>(
      formularioInicial
    );

  const [
    errores,
    setErrores,
  ] =
    useState<ErroresRegistro>(
      {}
    );

  const [
    loading,
    setLoading,
  ] =
    useState(false);

  const [
    loadingGoogle,
    setLoadingGoogle,
  ] =
    useState(false);

  const [
    mostrarPassword,
    setMostrarPassword,
  ] =
    useState(false);

  const [
    mostrarConfirmarPassword,
    setMostrarConfirmarPassword,
  ] =
    useState(false);

  const formularioDeshabilitado =
    loading ||
    loadingGoogle;

  /* ===================================================
     VALIDACIONES
  =================================================== */

  const validarCampo = (
    campo:
      keyof FormRegistro,
    valorOriginal:
      string
  ): string => {
    const valor =
      limpiarEspacios(
        valorOriginal
      );

    if (
      campo === "nombre"
    ) {
      if (!valor) {
        return "El nombre completo es obligatorio.";
      }

      if (
        valor.length < 3 ||
        valor.length > 100
      ) {
        return "El nombre debe tener entre 3 y 100 caracteres.";
      }

      if (
        !REGEX_NOMBRE.test(
          valor
        )
      ) {
        return "El nombre solo puede contener letras, espacios, apóstrofes y guiones.";
      }

      if (
        !valor.includes(" ")
      ) {
        return "Escribe tu nombre completo.";
      }

      return "";
    }

    if (
      campo === "email"
    ) {
      if (!valor) {
        return "El correo electrónico es obligatorio.";
      }

      if (
        valor.length > 150
      ) {
        return "El correo no debe superar los 150 caracteres.";
      }

      if (
        !REGEX_EMAIL.test(
          valor
        )
      ) {
        return "Escribe un correo electrónico válido.";
      }

      return "";
    }

    if (
      campo === "telefono"
    ) {
      if (!valor) {
        return "El número de teléfono es obligatorio.";
      }

      if (
        !REGEX_TELEFONO.test(
          valor
        )
      ) {
        return "El teléfono debe tener exactamente 10 números.";
      }

      return "";
    }

    if (
      campo === "password"
    ) {
      if (!valorOriginal) {
        return "La contraseña es obligatoria.";
      }

      if (
        valorOriginal.length < 8
      ) {
        return "La contraseña debe tener al menos 8 caracteres.";
      }

      if (
        valorOriginal.length > 64
      ) {
        return "La contraseña no debe superar los 64 caracteres.";
      }

      if (
        /\s/.test(
          valorOriginal
        )
      ) {
        return "La contraseña no puede contener espacios.";
      }

      if (
        !/[A-ZÁÉÍÓÚÑ]/.test(
          valorOriginal
        )
      ) {
        return "La contraseña debe incluir una letra mayúscula.";
      }

      if (
        !/[a-záéíóúñ]/.test(
          valorOriginal
        )
      ) {
        return "La contraseña debe incluir una letra minúscula.";
      }

      if (
        !/\d/.test(
          valorOriginal
        )
      ) {
        return "La contraseña debe incluir un número.";
      }

      if (
        !/[!@#$%^&*(),.?":{}|<>_\-+=/]/.test(
          valorOriginal
        )
      ) {
        return "La contraseña debe incluir un carácter especial.";
      }

      return "";
    }

    if (
      campo ===
      "confirmarPassword"
    ) {
      if (!valorOriginal) {
        return "Confirma tu contraseña.";
      }

      if (
        valorOriginal !==
        form.password
      ) {
        return "Las contraseñas no coinciden.";
      }

      return "";
    }

    return "";
  };

  const validarFormulario =
    (): ErroresRegistro => {
      const nuevosErrores:
        ErroresRegistro = {};

      (
        Object.keys(
          form
        ) as Array<
          keyof FormRegistro
        >
      ).forEach(
        (campo) => {
          const mensaje =
            validarCampo(
              campo,
              form[campo]
            );

          if (mensaje) {
            nuevosErrores[
              campo
            ] = mensaje;
          }
        }
      );

      return nuevosErrores;
    };

  /* ===================================================
     CAMPOS
  =================================================== */

  const cambiarValor = (
    evento:
      ChangeEvent<HTMLInputElement>
  ): void => {
    const {
      name,
      value,
    } = evento.target;

    const campo =
      name as
        keyof FormRegistro;

    let nuevoValor =
      value;

    if (
      campo === "nombre"
    ) {
      nuevoValor =
        value
          .replace(
            /^\s+/,
            ""
          )
          .replace(
            /\s{2,}/g,
            " "
          );
    }

    if (
      campo === "email"
    ) {
      nuevoValor =
        value
          .replace(
            /\s/g,
            ""
          )
          .toLowerCase();
    }

    if (
      campo === "telefono"
    ) {
      nuevoValor =
        value
          .replace(
            /\D/g,
            ""
          )
          .slice(
            0,
            10
          );
    }

    setForm(
      (
        formActual
      ) => ({
        ...formActual,
        [campo]:
          nuevoValor,
      })
    );

    setErrores(
      (
        erroresActuales
      ) => ({
        ...erroresActuales,
        [campo]: "",
        ...(campo ===
        "password"
          ? {
              confirmarPassword:
                "",
            }
          : {}),
      })
    );
  };

  const validarAlSalir = (
    evento:
      FocusEvent<HTMLInputElement>
  ): void => {
    const campo =
      evento.target
        .name as
        keyof FormRegistro;

    const mensaje =
      validarCampo(
        campo,
        evento.target.value
      );

    setErrores(
      (
        erroresActuales
      ) => ({
        ...erroresActuales,
        [campo]:
          mensaje,
      })
    );
  };

  /* ===================================================
     SESIÓN
  =================================================== */

  const guardarSesion = (
    data: RespuestaApi
  ): void => {
    if (data.token) {
      localStorage.setItem(
        "token",
        data.token
      );
    }

    if (data.usuario) {
      localStorage.setItem(
        "usuario",
        JSON.stringify(
          data.usuario
        )
      );
    }

    window.dispatchEvent(
      new Event(
        "sesionActualizada"
      )
    );
  };

  const redirigirPorRol = (
    rol?: string
  ): void => {
    if (
      rol === "admin"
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
      rol ===
      "investigador"
    ) {
      navigate(
        "/investigador",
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
     REGISTRO TRADICIONAL
  =================================================== */

  const enviarFormulario =
    async (
      evento:
        FormEvent<HTMLFormElement>
    ): Promise<void> => {
      evento.preventDefault();

      if (
        formularioDeshabilitado
      ) {
        return;
      }

      const erroresFormulario =
        validarFormulario();

      setErrores(
        erroresFormulario
      );

      const primerError =
        Object.values(
          erroresFormulario
        ).find(Boolean);

      if (primerError) {
        await Swal.fire({
          title:
            "Revisa el formulario",

          text:
            primerError,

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
            `${API_URL}/api/auth/register`,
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
                  nombre:
                    limpiarEspacios(
                      form.nombre
                    ),

                  email:
                    form.email
                      .trim()
                      .toLowerCase(),

                  telefono:
                    form.telefono,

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
              "No se pudo registrar el usuario."
          );
        }

        await Swal.fire({
          title:
            "Registro exitoso",

          text:
            "Tu cuenta fue creada correctamente. Ahora puedes iniciar sesión.",

          icon:
            "success",

          confirmButtonText:
            "Ir a iniciar sesión",

          confirmButtonColor:
            "#2f6f4f",
        });

        navigate(
          "/login",
          {
            replace: true,
          }
        );
      } catch (
        error: unknown
      ) {
        await Swal.fire({
          title:
            "Ocurrió un problema",

          text:
            error instanceof Error
              ? error.message
              : "No se pudo completar el registro.",

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setLoading(false);
      }
    };

  /* ===================================================
     GOOGLE
  =================================================== */

  const iniciarConGoogle =
    async (
      credentialResponse:
        CredentialResponse
    ): Promise<void> => {
      if (
        formularioDeshabilitado
      ) {
        return;
      }

      if (
        !credentialResponse
          .credential
      ) {
        await Swal.fire({
          title:
            "No se pudo continuar",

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

        guardarSesion(data);

        await Swal.fire({
          title:
            "Bienvenido",

          text:
            "Tu cuenta de Google se vinculó correctamente.",

          icon:
            "success",

          timer:
            1500,

          showConfirmButton:
            false,
        });

        redirigirPorRol(
          data.usuario?.rol
        );
      } catch (
        error: unknown
      ) {
        await Swal.fire({
          title:
            "Ocurrió un problema",

          text:
            error instanceof Error
              ? error.message
              : "No se pudo iniciar sesión con Google.",

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setLoadingGoogle(
          false
        );
      }
    };

  const claseCampo = (
    campo:
      keyof FormRegistro
  ): string =>
    errores[campo]
      ? "register-field register-field-error"
      : "register-field";

  /* ===================================================
     VISTA
  =================================================== */

  return (
    <main className="register-page">
      <section className="register-hero">
        <div className="register-hero-pattern" />

        <div className="register-hero-glow register-hero-glow-one" />

        <div className="register-hero-glow register-hero-glow-two" />

        <div className="register-container register-layout">
          <div className="register-hero-copy">
            <span className="register-badge">
              <Sparkles
                size={15}
              />

              Crea tu cuenta
            </span>

            <h1 className="register-title">
              Empieza a explorar
              Yolia de forma
              personalizada
            </h1>

            <p className="register-subtitle">
              Regístrate para guardar
              plantas, administrar tu
              perfil y acceder a una
              experiencia más completa
              dentro de la plataforma.
            </p>

            <div className="register-benefits">
              <span>
                <Leaf size={18} />

                Guarda tus plantas
                favoritas
              </span>

              <span>
                <ShieldCheck
                  size={18}
                />

                Administra tu cuenta
                de forma segura
              </span>

              <span>
                <Sparkles
                  size={18}
                />

                Accede a nuevas
                funciones de Yolia
              </span>
            </div>
          </div>

          <section className="register-card">
            <div className="register-heading">
              <div className="register-logo">
                <Leaf size={28} />
              </div>

              <span className="register-kicker">
                Bienvenido a Yolia
              </span>

              <h2>
                Crear cuenta
              </h2>

              <p>
                Completa tus datos o
                continúa con Google.
              </p>
            </div>

            <div className="register-google-container">
              {loadingGoogle ? (
                <div className="register-google-loading">
                  <LoaderCircle
                    size={19}
                    className="register-spin"
                  />

                  Verificando Google...
                </div>
              ) : (
                <GoogleLogin
                  onSuccess={(
                    credentialResponse
                  ) => {
                    void iniciarConGoogle(
                      credentialResponse
                    );
                  }}
                  onError={() => {
                    void Swal.fire({
                      title:
                        "No se pudo continuar",

                      text:
                        "Ocurrió un problema al abrir el acceso con Google.",

                      icon:
                        "error",

                      confirmButtonColor:
                        "#b6534c",
                    });
                  }}
                  text="signup_with"
                  shape="pill"
                  size="large"
                  width="100%"
                  theme="outline"
                  useOneTap={false}
                />
              )}
            </div>

            <div className="register-divider">
              <span />

              <p>
                o regístrate con correo
              </p>

              <span />
            </div>

            <form
              onSubmit={
                enviarFormulario
              }
              className="register-form"
              noValidate
            >
              <div
                className={
                  claseCampo(
                    "nombre"
                  )
                }
              >
                <label htmlFor="nombre">
                  Nombre completo
                </label>

                <div className="register-input-wrapper">
                  <UserRound
                    size={18}
                  />

                  <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    placeholder="Ejemplo: María López"
                    value={
                      form.nombre
                    }
                    onChange={
                      cambiarValor
                    }
                    onBlur={
                      validarAlSalir
                    }
                    minLength={3}
                    maxLength={100}
                    autoComplete="name"
                    disabled={
                      formularioDeshabilitado
                    }
                  />
                </div>

                {errores.nombre && (
                  <small className="register-error-text">
                    {
                      errores.nombre
                    }
                  </small>
                )}
              </div>

              <div
                className={
                  claseCampo(
                    "email"
                  )
                }
              >
                <label htmlFor="email">
                  Correo electrónico
                </label>

                <div className="register-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="correo@ejemplo.com"
                    value={
                      form.email
                    }
                    onChange={
                      cambiarValor
                    }
                    onBlur={
                      validarAlSalir
                    }
                    maxLength={150}
                    autoComplete="email"
                    disabled={
                      formularioDeshabilitado
                    }
                  />
                </div>

                {errores.email && (
                  <small className="register-error-text">
                    {
                      errores.email
                    }
                  </small>
                )}
              </div>

              <div
                className={
                  claseCampo(
                    "telefono"
                  )
                }
              >
                <label htmlFor="telefono">
                  Número de teléfono
                </label>

                <div className="register-input-wrapper">
                  <Phone
                    size={18}
                  />

                  <input
                    id="telefono"
                    type="tel"
                    name="telefono"
                    placeholder="10 dígitos"
                    value={
                      form.telefono
                    }
                    onChange={
                      cambiarValor
                    }
                    onBlur={
                      validarAlSalir
                    }
                    maxLength={10}
                    autoComplete="tel"
                    inputMode="numeric"
                    disabled={
                      formularioDeshabilitado
                    }
                  />
                </div>

                {errores.telefono && (
                  <small className="register-error-text">
                    {
                      errores.telefono
                    }
                  </small>
                )}
              </div>

              <div
                className={
                  claseCampo(
                    "password"
                  )
                }
              >
                <label htmlFor="password">
                  Contraseña
                </label>

                <div className="register-input-wrapper">
                  <LockKeyhole
                    size={18}
                  />

                  <input
                    id="password"
                    type={
                      mostrarPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    placeholder="Mínimo 8 caracteres"
                    value={
                      form.password
                    }
                    onChange={
                      cambiarValor
                    }
                    onBlur={
                      validarAlSalir
                    }
                    minLength={8}
                    maxLength={64}
                    autoComplete="new-password"
                    disabled={
                      formularioDeshabilitado
                    }
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setMostrarPassword(
                        (
                          actual
                        ) =>
                          !actual
                      )
                    }
                    aria-label={
                      mostrarPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    disabled={
                      formularioDeshabilitado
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

                <small className="register-help-text">
                  Usa mayúscula,
                  minúscula, número y
                  carácter especial.
                </small>

                {errores.password && (
                  <small className="register-error-text">
                    {
                      errores.password
                    }
                  </small>
                )}
              </div>

              <div
                className={
                  claseCampo(
                    "confirmarPassword"
                  )
                }
              >
                <label htmlFor="confirmarPassword">
                  Confirmar contraseña
                </label>

                <div className="register-input-wrapper">
                  <LockKeyhole
                    size={18}
                  />

                  <input
                    id="confirmarPassword"
                    type={
                      mostrarConfirmarPassword
                        ? "text"
                        : "password"
                    }
                    name="confirmarPassword"
                    placeholder="Repite tu contraseña"
                    value={
                      form.confirmarPassword
                    }
                    onChange={
                      cambiarValor
                    }
                    onBlur={
                      validarAlSalir
                    }
                    minLength={8}
                    maxLength={64}
                    autoComplete="new-password"
                    disabled={
                      formularioDeshabilitado
                    }
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setMostrarConfirmarPassword(
                        (
                          actual
                        ) =>
                          !actual
                      )
                    }
                    aria-label={
                      mostrarConfirmarPassword
                        ? "Ocultar confirmación"
                        : "Mostrar confirmación"
                    }
                    disabled={
                      formularioDeshabilitado
                    }
                  >
                    {mostrarConfirmarPassword ? (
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

                {errores.confirmarPassword && (
                  <small className="register-error-text">
                    {
                      errores.confirmarPassword
                    }
                  </small>
                )}
              </div>

              <button
                type="submit"
                className="register-submit-btn"
                disabled={
                  formularioDeshabilitado
                }
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="register-spin"
                    />

                    Registrando...
                  </>
                ) : (
                  <>
                    Crear cuenta

                    <ArrowRight
                      size={18}
                    />
                  </>
                )}
              </button>
            </form>

            <p className="register-footer-text">
              ¿Ya tienes cuenta?

              <Link
                to="/login"
                className="register-link"
              >
                Inicia sesión
              </Link>
            </p>

            <div className="register-security-note">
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