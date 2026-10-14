import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import Swal from "sweetalert2";
import {
  Activity,
  Award,
  Building2,
  CalendarDays,
  Camera,
  CheckCircle2,
  Edit3,
  Mail,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  User,
  X,
  XCircle,
} from "lucide-react";

import InvestigadorLayout from "../../layouts/InvestigadorLayouts";
import { API_URL } from "../../config/api";

import "../../styles/investigador.css";
import "../../styles/investigador-perfil.css";

interface PerfilInvestigador {
  id_usuario: number;
  nombre: string;
  email: string;
  telefono: string | null;
  avatar: string | null;
  rol: string;
  id_centro: number | null;
  centro_investigacion: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface EstadisticasPerfil {
  total: number;
  aprobadas: number;
  rechazadas: number;
  porcentajeAprobacion: number;
}

interface ActividadReciente {
  id_revision: number;
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string | null;
  estado: "aprobada" | "rechazada";
  observaciones: string | null;
  fecha_revision: string;
}

interface RespuestaPerfil {
  perfil: PerfilInvestigador;
  estadisticas: EstadisticasPerfil;
  actividadReciente: ActividadReciente[];
}

interface FormularioPerfil {
  nombre: string;
  telefono: string;
}

const estadisticasIniciales: EstadisticasPerfil = {
  total: 0,
  aprobadas: 0,
  rechazadas: 0,
  porcentajeAprobacion: 0,
};

const obtenerToken = (): string => {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken") ||
    ""
  );
};

const obtenerIniciales = (nombre: string): string => {
  const partes = nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (partes.length === 0) {
    return "IN";
  }

  if (partes.length === 1) {
    return partes[0].slice(0, 2).toUpperCase();
  }

  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
};

const formatearFecha = (
  fecha: string | null | undefined
): string => {
  if (!fecha) {
    return "No disponible";
  }

  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(fechaConvertida);
};

const formatearFechaHora = (fecha: string): string => {
  const fechaConvertida = new Date(fecha);

  if (Number.isNaN(fechaConvertida.getTime())) {
    return "Fecha no disponible";
  }

  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fechaConvertida);
};

const formatearRol = (rol: string): string => {
  if (!rol) {
    return "Investigador";
  }

  return rol
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letra) => letra.toUpperCase());
};

const obtenerUrlAvatar = (
  avatar: string | null
): string | null => {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }

  const ruta = avatar.startsWith("/")
    ? avatar
    : `/${avatar}`;

  return `${API_URL}${ruta}`;
};

function Perfil() {
  const [perfil, setPerfil] =
    useState<PerfilInvestigador | null>(null);

  const [estadisticas, setEstadisticas] =
    useState<EstadisticasPerfil>(
      estadisticasIniciales
    );

  const [actividadReciente, setActividadReciente] =
    useState<ActividadReciente[]>([]);

  const [formulario, setFormulario] =
    useState<FormularioPerfil>({
      nombre: "",
      telefono: "",
    });

  const [cargando, setCargando] =
    useState<boolean>(true);

  const [guardando, setGuardando] =
    useState<boolean>(false);

  const [editando, setEditando] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string>("");

  const [subiendoAvatar, setSubiendoAvatar] =
    useState<boolean>(false);

  const inputAvatarRef =
    useRef<HTMLInputElement>(null);

  const avatarUrl =
    obtenerUrlAvatar(
      perfil?.avatar || null
    );

  const cargarPerfil = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const token = obtenerToken();

      if (!token) {
        throw new Error(
          "No se encontró una sesión activa"
        );
      }

      const respuesta = await fetch(
        `${API_URL}/api/investigador/perfil`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje ||
            "No se pudo cargar el perfil"
        );
      }

      const resultado =
        datos as RespuestaPerfil;

      setPerfil(resultado.perfil);
      setEstadisticas(
        resultado.estadisticas ||
          estadisticasIniciales
      );
      setActividadReciente(
        resultado.actividadReciente || []
      );

      setFormulario({
        nombre: resultado.perfil.nombre || "",
        telefono:
          resultado.perfil.telefono || "",
      });
    } catch (errorDesconocido) {
      const mensaje =
        errorDesconocido instanceof Error
          ? errorDesconocido.message
          : "No se pudo cargar el perfil";

      setError(mensaje);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarPerfil();
  }, [cargarPerfil]);

  const manejarCambio = (
    evento: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const cancelarEdicion = () => {
    if (!perfil) {
      return;
    }

    setFormulario({
      nombre: perfil.nombre || "",
      telefono: perfil.telefono || "",
    });

    setEditando(false);
  };

  const guardarPerfil = async (
    evento: FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();

    const nombre = formulario.nombre.trim();
    const telefono =
      formulario.telefono.trim();

    if (nombre.length < 3) {
      await Swal.fire({
        icon: "warning",
        title: "Nombre inválido",
        text: "El nombre debe tener al menos 3 caracteres.",
        confirmButtonText: "Entendido",
      });

      return;
    }

    try {
      setGuardando(true);

      const token = obtenerToken();

      const respuesta = await fetch(
        `${API_URL}/api/investigador/perfil`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nombre,
            telefono,
          }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje ||
            "No se pudo actualizar el perfil"
        );
      }

      setPerfil((anterior) => {
        if (!anterior) {
          return anterior;
        }

        return {
          ...anterior,
          nombre:
            datos.perfil?.nombre || nombre,
          telefono:
            datos.perfil?.telefono ||
            telefono ||
            null,
          updated_at:
            datos.perfil?.updated_at ||
            anterior.updated_at,
        };
      });

      setFormulario({
        nombre:
          datos.perfil?.nombre || nombre,
        telefono:
          datos.perfil?.telefono ||
          telefono,
      });

      setEditando(false);

      await Swal.fire({
        icon: "success",
        title: "Perfil actualizado",
        text:
          datos.mensaje ||
          "Tus datos se actualizaron correctamente.",
        confirmButtonText: "Aceptar",
      });
    } catch (errorDesconocido) {
      const mensaje =
        errorDesconocido instanceof Error
          ? errorDesconocido.message
          : "No se pudo actualizar el perfil";

      await Swal.fire({
        icon: "error",
        title: "No se pudo guardar",
        text: mensaje,
        confirmButtonText: "Aceptar",
      });
    } finally {
      setGuardando(false);
    }
  };

  const cambiarAvatar = async (
    evento: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const archivo =
      evento.target.files?.[0];

    evento.target.value = "";

    if (!archivo) {
      return;
    }

    const tiposPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !tiposPermitidos.includes(
        archivo.type
      )
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Formato no permitido",
        text:
          "Selecciona una imagen JPG, PNG o WEBP.",
        confirmButtonText: "Entendido",
      });

      return;
    }

    const limiteBytes =
      5 * 1024 * 1024;

    if (archivo.size > limiteBytes) {
      await Swal.fire({
        icon: "warning",
        title: "Imagen demasiado grande",
        text:
          "La imagen no puede superar los 5 MB.",
        confirmButtonText: "Entendido",
      });

      return;
    }

    const token = obtenerToken();

    if (!token) {
      await Swal.fire({
        icon: "warning",
        title: "Sesión no válida",
        text:
          "Inicia sesión nuevamente.",
        confirmButtonText: "Aceptar",
      });

      return;
    }

    const formData = new FormData();

    formData.append(
      "avatar",
      archivo
    );

    try {
      setSubiendoAvatar(true);

      const respuesta = await fetch(
        `${API_URL}/api/investigador/avatar`,
        {
          method: "PUT",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje ||
            "No se pudo actualizar la foto."
        );
      }

      setPerfil((anterior) => {
        if (!anterior) {
          return anterior;
        }

        return {
          ...anterior,
          avatar:
            datos.avatar || anterior.avatar,
          updated_at:
            new Date().toISOString(),
        };
      });

      await Swal.fire({
        icon: "success",
        title: "Foto actualizada",
        text:
          datos.mensaje ||
          "Tu foto de perfil se actualizó correctamente.",
        confirmButtonText: "Aceptar",
      });
    } catch (errorDesconocido) {
      const mensaje =
        errorDesconocido instanceof Error
          ? errorDesconocido.message
          : "No se pudo actualizar la foto.";

      await Swal.fire({
        icon: "error",
        title:
          "No se pudo actualizar la foto",
        text: mensaje,
        confirmButtonText: "Aceptar",
      });
    } finally {
      setSubiendoAvatar(false);
    }
  };

  if (cargando) {
    return (
      <InvestigadorLayout>
        <main className="invest-page profile-page">
          <section className="profile-hero">
            <div className="profile-loading-header">
              <div className="profile-skeleton profile-skeleton-avatar" />

              <div className="profile-loading-text">
                <div className="profile-skeleton profile-skeleton-title" />
                <div className="profile-skeleton profile-skeleton-line" />
                <div className="profile-skeleton profile-skeleton-line small" />
              </div>
            </div>
          </section>

          <section className="profile-stats-grid">
            {[1, 2, 3, 4].map((item) => (
              <article
                className="profile-stat-card"
                key={item}
              >
                <div className="profile-skeleton profile-skeleton-card" />
              </article>
            ))}
          </section>
        </main>
      </InvestigadorLayout>
    );
  }

  if (error || !perfil) {
    return (
      <InvestigadorLayout>
        <main className="invest-page profile-page">
          <section className="profile-error-card">
            <XCircle size={52} />

            <h2>No se pudo cargar el perfil</h2>

            <p>
              {error ||
                "Ocurrió un error inesperado."}
            </p>

            <button
              type="button"
              className="profile-primary-button"
              onClick={cargarPerfil}
            >
              <RefreshCw size={18} />
              Intentar de nuevo
            </button>
          </section>
        </main>
      </InvestigadorLayout>
    );
  }

  return (
    <InvestigadorLayout>
      <main className="invest-page profile-page">
        <section className="profile-hero">
          <div className="profile-hero-content">
            <div className="profile-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`Foto de ${perfil.nombre}`}
                />
              ) : (
                <span>
                  {obtenerIniciales(
                    perfil.nombre
                  )}
                </span>
              )}

              <button
                type="button"
                className="profile-avatar-button"
                aria-label="Cambiar foto de perfil"
                title="Cambiar foto"
                disabled={subiendoAvatar}
                onClick={() =>
                  inputAvatarRef.current?.click()
                }
              >
                {subiendoAvatar ? (
                  <RefreshCw
                    size={18}
                    className="profile-spin"
                  />
                ) : (
                  <Camera size={18} />
                )}
              </button>

              <input
                ref={inputAvatarRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(evento) => {
                  void cambiarAvatar(
                    evento
                  );
                }}
              />
            </div>

            <div className="profile-identity">
              <span className="invest-badge">
                <ShieldCheck size={16} />
                Perfil del investigador
              </span>

              <h1>{perfil.nombre}</h1>

              <p className="profile-email">
                <Mail size={17} />
                {perfil.email}
              </p>

              <p className="profile-center">
                <Building2 size={17} />
                {perfil.centro_investigacion ||
                  "Centro no asignado"}
              </p>
            </div>

            <div className="profile-hero-actions">
              {!editando ? (
                <>
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() =>
                      setEditando(true)
                    }
                  >
                    <Edit3 size={18} />
                    Editar perfil
                  </button>

                  <button
                    type="button"
                    className="invest-refresh-button"
                    onClick={cargarPerfil}
                  >
                    <RefreshCw size={18} />
                    Actualizar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="profile-cancel-hero-button"
                  onClick={cancelarEdicion}
                >
                  <X size={18} />
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="profile-stats-grid">
          <article className="profile-stat-card">
            <div className="profile-stat-icon total">
              <Activity size={24} />
            </div>

            <div>
              <span>Mis revisiones</span>
              <strong>{estadisticas.total}</strong>
            </div>
          </article>

          <article className="profile-stat-card">
            <div className="profile-stat-icon approved">
              <CheckCircle2 size={24} />
            </div>

            <div>
              <span>Aprobadas</span>
              <strong>
                {estadisticas.aprobadas}
              </strong>
            </div>
          </article>

          <article className="profile-stat-card">
            <div className="profile-stat-icon rejected">
              <XCircle size={24} />
            </div>

            <div>
              <span>Rechazadas</span>
              <strong>
                {estadisticas.rechazadas}
              </strong>
            </div>
          </article>

          <article className="profile-stat-card">
            <div className="profile-stat-icon percentage">
              <Award size={24} />
            </div>

            <div>
              <span>Aprobación</span>
              <strong>
                {
                  estadisticas.porcentajeAprobacion
                }
                %
              </strong>
            </div>
          </article>
        </section>

        <section className="profile-main-grid">
          <article className="profile-panel">
            <div className="profile-panel-header">
              <div>
                <span className="profile-section-label">
                  Datos personales
                </span>

                <h2>Información del perfil</h2>
              </div>

              {!editando && (
                <button
                  type="button"
                  className="profile-small-edit-button"
                  onClick={() =>
                    setEditando(true)
                  }
                >
                  <Edit3 size={17} />
                  Editar
                </button>
              )}
            </div>

            {editando ? (
              <form
                className="profile-form"
                onSubmit={guardarPerfil}
              >
                <div className="profile-form-group">
                  <label htmlFor="nombre">
                    Nombre completo
                  </label>

                  <div className="profile-input-wrapper">
                    <User size={18} />

                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      value={formulario.nombre}
                      onChange={manejarCambio}
                      placeholder="Escribe tu nombre"
                      maxLength={120}
                      required
                    />
                  </div>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="telefono">
                    Teléfono
                  </label>

                  <div className="profile-input-wrapper">
                    <Phone size={18} />

                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      value={
                        formulario.telefono
                      }
                      onChange={manejarCambio}
                      placeholder="Ejemplo: 9191234567"
                      maxLength={20}
                    />
                  </div>
                </div>

                <div className="profile-form-actions">
                  <button
                    type="button"
                    className="profile-secondary-button"
                    onClick={cancelarEdicion}
                    disabled={guardando}
                  >
                    <X size={18} />
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="profile-primary-button"
                    disabled={guardando}
                  >
                    {guardando ? (
                      <>
                        <RefreshCw
                          size={18}
                          className="profile-spin"
                        />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Guardar cambios
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info-list">
                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <User size={20} />
                  </div>

                  <div>
                    <span>Nombre completo</span>
                    <strong>
                      {perfil.nombre}
                    </strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Mail size={20} />
                  </div>

                  <div>
                    <span>Correo electrónico</span>
                    <strong>
                      {perfil.email}
                    </strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Phone size={20} />
                  </div>

                  <div>
                    <span>Teléfono</span>
                    <strong>
                      {perfil.telefono ||
                        "No registrado"}
                    </strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <Building2 size={20} />
                  </div>

                  <div>
                    <span>
                      Centro de investigación
                    </span>
                    <strong>
                      {perfil.centro_investigacion ||
                        "No asignado"}
                    </strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <span>Rol</span>
                    <strong>
                      {formatearRol(perfil.rol)}
                    </strong>
                  </div>
                </div>

                <div className="profile-info-item">
                  <div className="profile-info-icon">
                    <CalendarDays size={20} />
                  </div>

                  <div>
                    <span>Miembro desde</span>
                    <strong>
                      {formatearFecha(
                        perfil.created_at
                      )}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </article>

          <article className="profile-panel">
            <div className="profile-panel-header">
              <div>
                <span className="profile-section-label">
                  Historial reciente
                </span>

                <h2>Actividad reciente</h2>
              </div>

              <Activity size={23} />
            </div>

            {actividadReciente.length === 0 ? (
              <div className="profile-empty-state">
                <Activity size={42} />

                <h3>Sin actividad reciente</h3>

                <p>
                  Tus revisiones aparecerán aquí
                  cuando apruebes o rechaces
                  plantas.
                </p>
              </div>
            ) : (
              <div className="profile-activity-list">
                {actividadReciente.map(
                  (actividad) => {
                    const aprobada =
                      actividad.estado ===
                      "aprobada";

                    return (
                      <div
                        className="profile-activity-item"
                        key={
                          actividad.id_revision
                        }
                      >
                        <div
                          className={`profile-activity-icon ${
                            aprobada
                              ? "approved"
                              : "rejected"
                          }`}
                        >
                          {aprobada ? (
                            <CheckCircle2
                              size={20}
                            />
                          ) : (
                            <XCircle size={20} />
                          )}
                        </div>

                        <div className="profile-activity-content">
                          <div className="profile-activity-top">
                            <strong>
                              {
                                actividad.nombre_comun
                              }
                            </strong>

                            <span
                              className={`profile-status ${
                                aprobada
                                  ? "approved"
                                  : "rejected"
                              }`}
                            >
                              {aprobada
                                ? "Aprobada"
                                : "Rechazada"}
                            </span>
                          </div>

                          <em>
                            {actividad.nombre_cientifico ||
                              "Sin nombre científico"}
                          </em>

                          <small>
                            {formatearFechaHora(
                              actividad.fecha_revision
                            )}
                          </small>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </article>
        </section>
      </main>
    </InvestigadorLayout>
  );
}

export default Perfil;