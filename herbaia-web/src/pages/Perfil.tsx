import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  BadgeCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  Crown,
  CreditCard,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import Swal from "sweetalert2";

import {
  cerrarSesion,
  obtenerToken,
  obtenerUsuarioSesion,
} from "../utils/auth";

import { API_URL } from "../config/api";

import "../styles/perfil.css";

type UsuarioSesion = {
  id_usuario: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  avatar: string | null;
  rol: string;
  es_premium: number | boolean;
  fecha_inicio_premium?: string | null;
  fecha_fin_premium?: string | null;
  proveedor_auth?: string;
};

type Suscripcion = {
  id_suscripcion: number;
  id_usuario: number;
  id_plan: number;
  proveedor: string;

  estado:
    | "pendiente"
    | "autorizada"
    | "activa"
    | "pausada"
    | "cancelada"
    | "vencida";

  fecha_inicio: string | null;
  fecha_fin: string | null;

  renovacion_automatica:
    | number
    | boolean;

  payer_email: string | null;

  plan: string;
  descripcion: string | null;
  precio: string | number;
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

type Pago = {
  id_pago: number;
  id_suscripcion: number;
  id_pago_mp: string | null;
  referencia_externa: string | null;
  monto: string | number;
  moneda: string;
  metodo_pago: string | null;

  estado:
    | "aprobado"
    | "pendiente"
    | "en_proceso"
    | "rechazado"
    | "cancelado"
    | "reembolsado"
    | string;

  fecha_pago: string | null;
  created_at?: string | null;
  updated_at?: string | null;

  estado_suscripcion?: string;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;

  id_plan: number;
  plan: string;
};

type ResumenPagos = {
  total: number;
  aprobados: number;
  pendientes: number;
  rechazados: number;
  reembolsados: number;
  total_pagado: number;
  moneda: string;
};

type RespuestaPerfil = {
  mensaje?: string;
  usuario?: UsuarioSesion;
};

type RespuestaSuscripcion = {
  premium: boolean;
  suscripcion: Suscripcion | null;
  mensaje?: string;
};

type RespuestaPagos = {
  pagos: Pago[];
  resumen: ResumenPagos;
  mensaje?: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

const resumenPagosInicial: ResumenPagos = {
  total: 0,
  aprobados: 0,
  pendientes: 0,
  rechazados: 0,
  reembolsados: 0,
  total_pagado: 0,
  moneda: "MXN",
};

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

const obtenerMensajeError = (
  error: unknown,
  predeterminado: string
): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return predeterminado;
};

const esValorActivo = (
  valor:
    | number
    | boolean
    | undefined
): boolean => {
  return (
    valor === true ||
    Number(valor) === 1
  );
};

const formatearFecha = (
  fecha: string | null | undefined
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

const formatearPrecio = (
  precio: string | number,
  moneda: string
): string => {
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
    Number(precio) || 0
  );
};

const obtenerTextoEstadoPago = (
  estado: string
): string => {
  const estados: Record<
    string,
    string
  > = {
    aprobado: "Aprobado",
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    rechazado: "Rechazado",
    cancelado: "Cancelado",
    reembolsado: "Reembolsado",
  };

  return (
    estados[estado] ||
    estado
  );
};

export default function Perfil() {
  const navigate = useNavigate();

  const token = obtenerToken();

  const usuarioInicial =
    obtenerUsuarioSesion() as
      | UsuarioSesion
      | null;

  const [
    usuario,
    setUsuario,
  ] =
    useState<UsuarioSesion | null>(
      usuarioInicial
    );

  const [
    form,
    setForm,
  ] = useState({
    nombre:
      usuarioInicial?.nombre || "",

    email:
      usuarioInicial?.email || "",

    telefono:
      usuarioInicial?.telefono || "",
  });

  const [
    passwordForm,
    setPasswordForm,
  ] = useState({
    passwordActual: "",
    passwordNuevo: "",
    confirmarPassword: "",
  });

  const [
    avatarFile,
    setAvatarFile,
  ] = useState<File | null>(null);

  const [
    avatarPreview,
    setAvatarPreview,
  ] = useState<string | null>(
    null
  );

  const [
    avatarError,
    setAvatarError,
  ] = useState(false);

  const [
    loadingPerfil,
    setLoadingPerfil,
  ] = useState(false);

  const [
    loadingPassword,
    setLoadingPassword,
  ] = useState(false);

  const [
    loadingAvatar,
    setLoadingAvatar,
  ] = useState(false);

  const [
    loadingPremium,
    setLoadingPremium,
  ] = useState(true);

  const [
    loadingPagos,
    setLoadingPagos,
  ] = useState(true);

  const [
    esPremium,
    setEsPremium,
  ] = useState(false);

  const [
    suscripcion,
    setSuscripcion,
  ] =
    useState<Suscripcion | null>(
      null
    );

  const [
    pagos,
    setPagos,
  ] = useState<Pago[]>([]);

  const [
    resumenPagos,
    setResumenPagos,
  ] =
    useState<ResumenPagos>(
      resumenPagosInicial
    );

  const [
    errorPagos,
    setErrorPagos,
  ] = useState<string | null>(
    null
  );

  const esGoogle =
    usuario?.proveedor_auth ===
    "google";

  const iniciales = useMemo(() => {
    if (!usuario?.nombre) {
      return "U";
    }

    return usuario.nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) =>
        parte
          .charAt(0)
          .toUpperCase()
      )
      .join("");
  }, [usuario?.nombre]);

  const avatarUrl = useMemo(() => {
    if (avatarError) {
      return null;
    }

    if (avatarPreview) {
      return avatarPreview;
    }

    if (!usuario?.avatar) {
      return null;
    }

    if (
      usuario.avatar.startsWith(
        "http://"
      ) ||
      usuario.avatar.startsWith(
        "https://"
      ) ||
      usuario.avatar.startsWith(
        "data:"
      )
    ) {
      return usuario.avatar;
    }

    const rutaLimpia =
      usuario.avatar.replace(
        /^\/+/,
        ""
      );

    if (
      rutaLimpia.startsWith(
        "uploads/"
      )
    ) {
      return `${API_URL}/${rutaLimpia}`;
    }

    return `${API_URL}/uploads/avatars/${rutaLimpia}`;
  }, [
    avatarError,
    avatarPreview,
    usuario?.avatar,
  ]);

  const cargarSuscripcion =
    useCallback(
      async (): Promise<void> => {
        if (!token) {
          setLoadingPremium(false);
          return;
        }

        try {
          setLoadingPremium(true);

          const respuesta =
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

          const data =
            await leerRespuesta<RespuestaSuscripcion>(
              respuesta
            );

          if (!respuesta.ok) {
            throw new Error(
              data.mensaje ||
                "No se pudo consultar tu suscripción."
            );
          }

          setEsPremium(
            Boolean(data.premium)
          );

          setSuscripcion(
            data.suscripcion ||
              null
          );
        } catch (error) {
          console.error(
            "Error al consultar Premium:",
            error
          );

          setEsPremium(false);
          setSuscripcion(null);
        } finally {
          setLoadingPremium(false);
        }
      },
      [token]
    );

  const cargarPagos =
    useCallback(
      async (): Promise<void> => {
        if (!token) {
          setLoadingPagos(false);
          return;
        }

        try {
          setLoadingPagos(true);
          setErrorPagos(null);

          const respuesta =
            await fetch(
              `${API_URL}/api/premium/mis-pagos`,
              {
                method: "GET",

                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },

                cache: "no-store",
              }
            );

          const data =
            await leerRespuesta<RespuestaPagos>(
              respuesta
            );

          if (!respuesta.ok) {
            throw new Error(
              data.mensaje ||
                "No se pudo obtener el historial de pagos."
            );
          }

          setPagos(
            Array.isArray(data.pagos)
              ? data.pagos
              : []
          );

          setResumenPagos({
            ...resumenPagosInicial,
            ...(data.resumen ||
              {}),
          });
        } catch (error) {
          console.error(
            "Error al consultar pagos:",
            error
          );

          setPagos([]);

          setResumenPagos(
            resumenPagosInicial
          );

          setErrorPagos(
            obtenerMensajeError(
              error,
              "No se pudo cargar el historial."
            )
          );
        } finally {
          setLoadingPagos(false);
        }
      },
      [token]
    );

  useEffect(() => {
    void cargarSuscripcion();
    void cargarPagos();
  }, [
    cargarSuscripcion,
    cargarPagos,
  ]);

  useEffect(() => {
    return () => {
      if (
        avatarPreview?.startsWith(
          "blob:"
        )
      ) {
        URL.revokeObjectURL(
          avatarPreview
        );
      }
    };
  }, [avatarPreview]);

  const actualizarUsuarioLocal = (
    usuarioActualizado: UsuarioSesion
  ): void => {
    localStorage.setItem(
      "usuario",
      JSON.stringify(
        usuarioActualizado
      )
    );

    setUsuario(
      usuarioActualizado
    );

    setForm({
      nombre:
        usuarioActualizado.nombre ||
        "",

      email:
        usuarioActualizado.email ||
        "",

      telefono:
        usuarioActualizado.telefono ||
        "",
    });
  };

  const cambiarValor = (
    evento:
      ChangeEvent<HTMLInputElement>
  ): void => {
    const {
      name,
      value,
    } = evento.target;

    setForm(
      (estadoActual) => ({
        ...estadoActual,
        [name]: value,
      })
    );
  };

  const cambiarValorPassword = (
    evento:
      ChangeEvent<HTMLInputElement>
  ): void => {
    const {
      name,
      value,
    } = evento.target;

    setPasswordForm(
      (estadoActual) => ({
        ...estadoActual,
        [name]: value,
      })
    );
  };

  const seleccionarAvatar = async (
    evento:
      ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const archivo =
      evento.target.files?.[0];

    if (!archivo) {
      return;
    }

    const tiposPermitidos = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "image/webp",
    ];

    if (
      !tiposPermitidos.includes(
        archivo.type
      )
    ) {
      await Swal.fire({
        title:
          "Formato no permitido",

        text:
          "Solo puedes subir imágenes JPG, PNG o WEBP.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      evento.target.value = "";

      return;
    }

    if (
      archivo.size >
      2 * 1024 * 1024
    ) {
      await Swal.fire({
        title:
          "Imagen muy pesada",

        text:
          "La imagen no debe superar los 2 MB.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      evento.target.value = "";

      return;
    }

    if (
      avatarPreview?.startsWith(
        "blob:"
      )
    ) {
      URL.revokeObjectURL(
        avatarPreview
      );
    }

    setAvatarFile(archivo);

    setAvatarPreview(
      URL.createObjectURL(
        archivo
      )
    );

    setAvatarError(false);
  };

  const subirAvatar =
    async (): Promise<void> => {
      if (!token) {
        navigate("/login");
        return;
      }

      if (!avatarFile) {
        await Swal.fire({
          title:
            "Selecciona una imagen",

          text:
            "Primero elige una foto para subir.",

          icon:
            "info",

          confirmButtonColor:
            "#315f4e",
        });

        return;
      }

      try {
        setLoadingAvatar(true);

        const formData =
          new FormData();

        formData.append(
          "avatar",
          avatarFile
        );

        const respuesta =
          await fetch(
            `${API_URL}/api/auth/avatar`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },

              body: formData,
            }
          );

        const data =
          await leerRespuesta<RespuestaPerfil>(
            respuesta
          );

        if (!respuesta.ok) {
          throw new Error(
            data.mensaje ||
              "No se pudo actualizar la foto."
          );
        }

        if (!data.usuario) {
          throw new Error(
            "El servidor no devolvió los datos actualizados."
          );
        }

        actualizarUsuarioLocal(
          data.usuario
        );

        if (
          avatarPreview?.startsWith(
            "blob:"
          )
        ) {
          URL.revokeObjectURL(
            avatarPreview
          );
        }

        setAvatarFile(null);
        setAvatarPreview(null);
        setAvatarError(false);

        await Swal.fire({
          toast: true,

          position:
            "top-end",

          title:
            "Foto actualizada",

          icon:
            "success",

          showConfirmButton:
            false,

          timer:
            2400,

          timerProgressBar:
            true,
        });
      } catch (error) {
        await Swal.fire({
          title:
            "No se pudo actualizar la foto",

          text:
            obtenerMensajeError(
              error,
              "Ocurrió un problema al subir la imagen."
            ),

          icon:
            "error",

          confirmButtonColor:
            "#b6534c",
        });
      } finally {
        setLoadingAvatar(false);
      }
    };

  const guardarPerfil = async (
    evento:
      FormEvent<HTMLFormElement>
  ): Promise<void> => {
    evento.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!form.nombre.trim()) {
      await Swal.fire({
        title:
          "Nombre obligatorio",

        text:
          "Ingresa tu nombre.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    if (!form.email.trim()) {
      await Swal.fire({
        title:
          "Correo obligatorio",

        text:
          "Ingresa tu correo electrónico.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    try {
      setLoadingPerfil(true);

      const respuesta =
        await fetch(
          `${API_URL}/api/auth/perfil`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body:
              JSON.stringify({
                nombre:
                  form.nombre.trim(),

                email:
                  form.email.trim(),

                telefono:
                  form.telefono.trim(),
              }),
          }
        );

      const data =
        await leerRespuesta<RespuestaPerfil>(
          respuesta
        );

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            "No se pudo actualizar el perfil."
        );
      }

      if (!data.usuario) {
        throw new Error(
          "El servidor no devolvió el perfil actualizado."
        );
      }

      actualizarUsuarioLocal(
        data.usuario
      );

      await Swal.fire({
        toast: true,

        position:
          "top-end",

        title:
          "Perfil actualizado",

        icon:
          "success",

        showConfirmButton:
          false,

        timer:
          2400,

        timerProgressBar:
          true,
      });
    } catch (error) {
      await Swal.fire({
        title:
          "No se pudo actualizar el perfil",

        text:
          obtenerMensajeError(
            error,
            "Ocurrió un problema inesperado."
          ),

        icon:
          "error",

        confirmButtonColor:
          "#b6534c",
      });
    } finally {
      setLoadingPerfil(false);
    }
  };

  const guardarPassword = async (
    evento:
      FormEvent<HTMLFormElement>
  ): Promise<void> => {
    evento.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (esGoogle) {
      await Swal.fire({
        title:
          "Cuenta vinculada con Google",

        text:
          "La contraseña se administra directamente desde Google.",

        icon:
          "info",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    if (
      !passwordForm.passwordActual ||
      !passwordForm.passwordNuevo ||
      !passwordForm.confirmarPassword
    ) {
      await Swal.fire({
        title:
          "Campos incompletos",

        text:
          "Completa todos los campos de contraseña.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    if (
      passwordForm.passwordNuevo
        .length < 6
    ) {
      await Swal.fire({
        title:
          "Contraseña muy corta",

        text:
          "La nueva contraseña debe tener al menos 6 caracteres.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    if (
      passwordForm.passwordNuevo !==
      passwordForm.confirmarPassword
    ) {
      await Swal.fire({
        title:
          "Las contraseñas no coinciden",

        text:
          "Verifica la nueva contraseña.",

        icon:
          "warning",

        confirmButtonColor:
          "#315f4e",
      });

      return;
    }

    try {
      setLoadingPassword(true);

      const respuesta =
        await fetch(
          `${API_URL}/api/auth/cambiar-password`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body:
              JSON.stringify({
                passwordActual:
                  passwordForm.passwordActual,

                passwordNuevo:
                  passwordForm.passwordNuevo,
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
            data.message ||
            "No se pudo cambiar la contraseña."
        );
      }

      setPasswordForm({
        passwordActual: "",
        passwordNuevo: "",
        confirmarPassword: "",
      });

      await Swal.fire({
        toast: true,

        position:
          "top-end",

        title:
          "Contraseña actualizada",

        icon:
          "success",

        showConfirmButton:
          false,

        timer:
          2400,

        timerProgressBar:
          true,
      });
    } catch (error) {
      await Swal.fire({
        title:
          "No se pudo cambiar la contraseña",

        text:
          obtenerMensajeError(
            error,
            "Ocurrió un problema inesperado."
          ),

        icon:
          "error",

        confirmButtonColor:
          "#b6534c",
      });
    } finally {
      setLoadingPassword(false);
    }
  };

  const salir =
    async (): Promise<void> => {
      const resultado =
        await Swal.fire({
          title:
            "¿Cerrar sesión?",

          text:
            "Tu sesión actual se cerrará.",

          icon:
            "question",

          showCancelButton:
            true,

          confirmButtonText:
            "Sí, salir",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#b6534c",

          cancelButtonColor:
            "#315f4e",

          reverseButtons:
            true,
        });

      if (
        !resultado.isConfirmed
      ) {
        return;
      }

      cerrarSesion();

      navigate("/login", {
        replace: true,
      });

      window.location.reload();
    };

  if (!usuario) {
    return (
      <main className="perfil-page">
        <section className="perfil-no-session">
          <UserRound size={42} />

          <h1>
            No has iniciado sesión
          </h1>

          <p>
            Inicia sesión para administrar
            tu información personal.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/login")
            }
          >
            Iniciar sesión
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="perfil-page">
      <section className="perfil-hero">
        <div className="perfil-hero-pattern" />
        <div className="perfil-hero-glow perfil-hero-glow-one" />
        <div className="perfil-hero-glow perfil-hero-glow-two" />

        <div className="perfil-container perfil-hero-content">
          <span className="perfil-badge">
            <Sparkles size={15} />
            Mi cuenta
          </span>

          <h1 className="perfil-title">
            Administra tu cuenta de Yolia
          </h1>

          <p className="perfil-subtitle">
            Actualiza tu información personal, revisa tu plan,
            consulta tus pagos y administra la seguridad de tu cuenta.
          </p>

          <div className="perfil-hero-points">
            <span>
              <UserRound size={17} />
              Datos personales
            </span>

            <span>
              <ShieldCheck size={17} />
              Seguridad de la cuenta
            </span>

            <span>
              <Crown size={17} />
              Plan y suscripción
            </span>
          </div>
        </div>
      </section>

      <section className="perfil-content-section">
        <div className="perfil-container">
          <section className="perfil-hero-card">
          <div className="perfil-avatar-section">
            <div className="perfil-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`Foto de ${usuario.nombre}`}
                  referrerPolicy="no-referrer"
                  onError={() => {
                    setAvatarError(true);
                  }}
                />
              ) : (
                <span>
                  {iniciales}
                </span>
              )}
            </div>

            <label
              htmlFor="perfil-avatar-input"
              className="perfil-avatar-camera"
              aria-label="Seleccionar foto"
            >
              <Camera size={17} />
            </label>

            <input
              id="perfil-avatar-input"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={(evento) => {
                void seleccionarAvatar(
                  evento
                );
              }}
            />
          </div>

          <div className="perfil-hero-data">
            <span className="perfil-hero-label">
              Mi cuenta
            </span>

            <h1>
              {usuario.nombre}
            </h1>

            <p>
              {usuario.email ||
                "Correo no disponible"}
            </p>

            <div className="perfil-hero-badges">
              <span>
                <ShieldCheck size={14} />

                {usuario.rol}
              </span>

              {esPremium ? (
                <span className="premium">
                  <Crown size={14} />

                  Premium
                </span>
              ) : (
                <span>
                  Plan gratuito
                </span>
              )}

              {esGoogle && (
                <span>
                  Cuenta Google
                </span>
              )}
            </div>
          </div>

          <div className="perfil-avatar-actions">
            {avatarFile && (
              <span>
                {avatarFile.name}
              </span>
            )}

            <button
              type="button"
              disabled={
                loadingAvatar ||
                !avatarFile
              }
              onClick={() => {
                void subirAvatar();
              }}
            >
              {loadingAvatar ? (
                <LoaderCircle
                  size={17}
                  className="perfil-spin"
                />
              ) : (
                <Save size={17} />
              )}

              {loadingAvatar
                ? "Guardando..."
                : "Guardar foto"}
            </button>
          </div>
        </section>

        <div className="perfil-main-grid">
          <div className="perfil-primary-column">
            <section className="perfil-card">
              <div className="perfil-card-heading">
                <div>
                  <UserRound size={20} />
                </div>

                <span>
                  <strong>
                    Información personal
                  </strong>

                  <small>
                    Actualiza tus datos
                    principales.
                  </small>
                </span>
              </div>

              <form
                className="perfil-form"
                onSubmit={(evento) => {
                  void guardarPerfil(
                    evento
                  );
                }}
              >
                <label>
                  Nombre completo

                  <div className="perfil-input-box">
                    <UserRound
                      size={17}
                    />

                    <input
                      type="text"
                      name="nombre"
                      value={form.nombre}
                      onChange={
                        cambiarValor
                      }
                      autoComplete="name"
                      disabled={
                        loadingPerfil
                      }
                      required
                    />
                  </div>
                </label>

                <label>
                  Correo electrónico

                  <div className="perfil-input-box">
                    <Mail size={17} />

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={
                        cambiarValor
                      }
                      autoComplete="email"
                      disabled={
                        loadingPerfil
                      }
                      required
                    />
                  </div>
                </label>

                <label>
                  Teléfono

                  <div className="perfil-input-box">
                    <Phone size={17} />

                    <input
                      type="tel"
                      name="telefono"
                      value={
                        form.telefono
                      }
                      onChange={
                        cambiarValor
                      }
                      autoComplete="tel"
                      disabled={
                        loadingPerfil
                      }
                      placeholder="Agrega tu número"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  className="perfil-primary-button"
                  disabled={
                    loadingPerfil
                  }
                >
                  {loadingPerfil ? (
                    <LoaderCircle
                      size={18}
                      className="perfil-spin"
                    />
                  ) : (
                    <Save size={18} />
                  )}

                  {loadingPerfil
                    ? "Guardando..."
                    : "Guardar cambios"}
                </button>
              </form>
            </section>

            <section className="perfil-card">
              <div className="perfil-card-heading">
                <div>
                  <KeyRound size={20} />
                </div>

                <span>
                  <strong>
                    Seguridad
                  </strong>

                  <small>
                    Protege el acceso a
                    tu cuenta.
                  </small>
                </span>
              </div>

              {esGoogle ? (
                <div className="perfil-google-box">
                  <div>
                    G
                  </div>

                  <span>
                    <strong>
                      Cuenta vinculada con Google
                    </strong>

                    <p>
                      Tu contraseña se
                      administra directamente
                      desde Google.
                    </p>
                  </span>
                </div>
              ) : (
                <form
                  className="perfil-form"
                  onSubmit={(evento) => {
                    void guardarPassword(
                      evento
                    );
                  }}
                >
                  <label>
                    Contraseña actual

                    <div className="perfil-input-box">
                      <KeyRound
                        size={17}
                      />

                      <input
                        type="password"
                        name="passwordActual"
                        value={
                          passwordForm.passwordActual
                        }
                        onChange={
                          cambiarValorPassword
                        }
                        autoComplete="current-password"
                        disabled={
                          loadingPassword
                        }
                        required
                      />
                    </div>
                  </label>

                  <label>
                    Nueva contraseña

                    <div className="perfil-input-box">
                      <KeyRound
                        size={17}
                      />

                      <input
                        type="password"
                        name="passwordNuevo"
                        value={
                          passwordForm.passwordNuevo
                        }
                        onChange={
                          cambiarValorPassword
                        }
                        autoComplete="new-password"
                        minLength={6}
                        disabled={
                          loadingPassword
                        }
                        required
                      />
                    </div>
                  </label>

                  <label>
                    Confirmar contraseña

                    <div className="perfil-input-box">
                      <CheckCircle2
                        size={17}
                      />

                      <input
                        type="password"
                        name="confirmarPassword"
                        value={
                          passwordForm.confirmarPassword
                        }
                        onChange={
                          cambiarValorPassword
                        }
                        autoComplete="new-password"
                        minLength={6}
                        disabled={
                          loadingPassword
                        }
                        required
                      />
                    </div>
                  </label>

                  <button
                    type="submit"
                    className="perfil-primary-button"
                    disabled={
                      loadingPassword
                    }
                  >
                    {loadingPassword ? (
                      <LoaderCircle
                        size={18}
                        className="perfil-spin"
                      />
                    ) : (
                      <ShieldCheck
                        size={18}
                      />
                    )}

                    {loadingPassword
                      ? "Actualizando..."
                      : "Cambiar contraseña"}
                  </button>
                </form>
              )}
            </section>
          </div>

          <aside className="perfil-secondary-column">
            <section className="perfil-premium-card">
              <div className="perfil-premium-top">
                <div>
                  <Crown size={25} />
                </div>

                <span>
                  <small>
                    Tu plan
                  </small>

                  <strong>
                    {esPremium
                      ? suscripcion?.plan ||
                        "Yolia Premium"
                      : "Plan gratuito"}
                  </strong>
                </span>
              </div>

              {loadingPremium ? (
                <div className="perfil-premium-loading">
                  <LoaderCircle
                    size={23}
                    className="perfil-spin"
                  />

                  Consultando plan...
                </div>
              ) : esPremium &&
                suscripcion ? (
                <>
                  <div className="perfil-plan-status active">
                    <BadgeCheck
                      size={18}
                    />

                    Suscripción activa
                  </div>

                  <div className="perfil-plan-details">
                    <div>
                      <span>
                        Precio
                      </span>

                      <strong>
                        {formatearPrecio(
                          suscripcion.precio,
                          suscripcion.moneda
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Inicio
                      </span>

                      <strong>
                        {formatearFecha(
                          suscripcion.fecha_inicio
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Próxima renovación
                      </span>

                      <strong>
                        {formatearFecha(
                          suscripcion.fecha_fin
                        )}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Renovación automática
                      </span>

                      <strong>
                        {esValorActivo(
                          suscripcion.renovacion_automatica
                        )
                          ? "Activada"
                          : "Desactivada"}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="perfil-premium-button"
                    onClick={() =>
                      navigate("/premium")
                    }
                  >
                    <ExternalLink
                      size={17}
                    />

                    Administrar suscripción
                  </button>
                </>
              ) : (
                <>
                  <div className="perfil-plan-status free">
                    <Sparkles
                      size={18}
                    />

                    Cuenta gratuita
                  </div>

                  <p className="perfil-premium-description">
                    Obtén acceso a IA
                    Premium, escaneos
                    ilimitados y una
                    experiencia sin anuncios.
                  </p>

                  <button
                    type="button"
                    className="perfil-premium-button"
                    onClick={() =>
                      navigate("/premium")
                    }
                  >
                    <Crown size={17} />

                    Obtener Premium
                  </button>
                </>
              )}
            </section>

            <section className="perfil-card perfil-account-card">
              <div className="perfil-card-heading">
                <div>
                  <CreditCard
                    size={20}
                  />
                </div>

                <span>
                  <strong>
                    Historial de pagos
                  </strong>

                  <small>
                    Pagos realizados en
                    Yolia.
                  </small>
                </span>
              </div>

              {loadingPagos ? (
                <div className="perfil-empty-payments">
                  <LoaderCircle
                    size={30}
                    className="perfil-spin"
                  />

                  <strong>
                    Cargando historial...
                  </strong>

                  <p>
                    Consultando tus pagos.
                  </p>
                </div>
              ) : errorPagos ? (
                <div className="perfil-empty-payments">
                  <CreditCard
                    size={30}
                  />

                  <strong>
                    No se pudo cargar
                  </strong>

                  <p>
                    {errorPagos}
                  </p>

                  <button
                    type="button"
                    className="perfil-retry-payments"
                    onClick={() => {
                      void cargarPagos();
                    }}
                  >
                    Intentar nuevamente
                  </button>
                </div>
              ) : pagos.length === 0 ? (
                <div className="perfil-empty-payments">
                  <CalendarDays
                    size={30}
                  />

                  <strong>
                    Sin pagos registrados
                  </strong>

                  <p>
                    Cuando realices un pago,
                    aparecerá en esta sección.
                  </p>
                </div>
              ) : (
                <>
                  <div className="perfil-payment-summary">
                    <div>
                      <span>
                        Total pagado
                      </span>

                      <strong>
                        {formatearPrecio(
                          resumenPagos.total_pagado,
                          resumenPagos.moneda
                        )}
                      </strong>
                    </div>

                    <span>
                      {resumenPagos.aprobados}{" "}
                      {resumenPagos.aprobados === 1
                        ? "pago aprobado"
                        : "pagos aprobados"}
                    </span>
                  </div>

                  <div className="perfil-payment-list">
                    {pagos.map(
                      (pago) => (
                        <article
                          key={
                            pago.id_pago
                          }
                          className="perfil-payment-item"
                        >
                          <div className="perfil-payment-main">
                            <div className="perfil-payment-icon">
                              <CreditCard
                                size={17}
                              />
                            </div>

                            <div>
                              <strong>
                                {pago.plan}
                              </strong>

                              <small>
                                {formatearFecha(
                                  pago.fecha_pago ||
                                    pago.created_at
                                )}
                              </small>

                              {pago.metodo_pago && (
                                <small>
                                  {
                                    pago.metodo_pago
                                  }
                                </small>
                              )}
                            </div>
                          </div>

                          <div className="perfil-payment-side">
                            <strong>
                              {formatearPrecio(
                                pago.monto,
                                pago.moneda
                              )}
                            </strong>

                            <span
                              className={`perfil-payment-status estado-${pago.estado}`}
                            >
                              {obtenerTextoEstadoPago(
                                pago.estado
                              )}
                            </span>
                          </div>
                        </article>
                      )
                    )}
                  </div>
                </>
              )}
            </section>

            <section className="perfil-card perfil-session-card">
              <div>
                <LogOut size={20} />

                <span>
                  <strong>
                    Cerrar sesión
                  </strong>

                  <small>
                    Finaliza tu sesión
                    actual.
                  </small>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  void salir();
                }}
              >
                Salir
              </button>
            </section>
          </aside>
        </div>
      </div>
      </section>
    </main>
  );
}