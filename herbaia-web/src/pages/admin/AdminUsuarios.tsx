import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Ban,
  CheckCircle2,
  Crown,
  Eye,
  LoaderCircle,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";

import Swal from "sweetalert2";

import AdminLayout from "../../layouts/AdminLayout";

import {
  obtenerToken,
  obtenerUsuarioSesion,
} from "../../utils/auth";

import { API_URL } from "../../config/api";

type RolUsuario =
  | "usuario"
  | "admin"
  | "investigador";

type EstadoUsuario =
  | "activo"
  | "bloqueado";

type UsuarioAdmin = {
  id_usuario: number;
  nombre: string;
  email: string | null;
  avatar: string | null;
  rol: RolUsuario;
  estado: EstadoUsuario;
  es_premium: number | boolean;
  fecha_registro: string | null;
};

type EstadisticasUsuarios = {
  total: number;
  usuarios: number;
  investigadores: number;
  administradores: number;
  premium: number;
  activos: number;
  bloqueados: number;
};

type RespuestaApi = {
  mensaje?: string;
};

type DatosEditarUsuario = {
  nombre: string;
  email: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
};

const estadisticasIniciales: EstadisticasUsuarios = {
  total: 0,
  usuarios: 0,
  investigadores: 0,
  administradores: 0,
  premium: 0,
  activos: 0,
  bloqueados: 0,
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
      month: "short",
      year: "numeric",
    }
  ).format(fechaConvertida);
};

const obtenerIniciales = (
  nombre: string
): string => {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) =>
      parte
        .charAt(0)
        .toUpperCase()
    )
    .join("");
};

const obtenerEtiquetaRol = (
  rol: RolUsuario
): string => {
  const etiquetas: Record<
    RolUsuario,
    string
  > = {
    usuario: "Usuario",
    admin: "Administrador",
    investigador: "Investigador",
  };

  return etiquetas[rol];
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

  const rutaLimpia =
    avatar.replace(/^\/+/, "");

  if (
    rutaLimpia.startsWith(
      "uploads/"
    )
  ) {
    return `${API_URL}/${rutaLimpia}`;
  }

  return `${API_URL}/uploads/avatars/${rutaLimpia}`;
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

export default function AdminUsuarios() {
  const token = obtenerToken();

  const administrador =
    obtenerUsuarioSesion();

  const [
    usuarios,
    setUsuarios,
  ] = useState<UsuarioAdmin[]>([]);

  const [
    estadisticas,
    setEstadisticas,
  ] =
    useState<EstadisticasUsuarios>(
      estadisticasIniciales
    );

  const [
    busqueda,
    setBusqueda,
  ] = useState("");

  const [
    filtroRol,
    setFiltroRol,
  ] = useState("");

  const [
    filtroEstado,
    setFiltroEstado,
  ] = useState("");

  const [
    cargando,
    setCargando,
  ] = useState(true);

  const [
    cargandoAccion,
    setCargandoAccion,
  ] = useState<number | null>(
    null
  );

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  const cargarUsuarios =
    useCallback(
      async (): Promise<void> => {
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

          if (filtroRol) {
            parametros.set(
              "rol",
              filtroRol
            );
          }

          if (filtroEstado) {
            parametros.set(
              "estado",
              filtroEstado
            );
          }

          const query =
            parametros.toString();

          const respuesta =
            await fetch(
              `${API_URL}/api/admin/usuarios${
                query
                  ? `?${query}`
                  : ""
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
              | UsuarioAdmin[]
              | RespuestaApi
            >(respuesta);

          if (!respuesta.ok) {
            throw new Error(
              !Array.isArray(data)
                ? data.mensaje ||
                    "No se pudieron cargar los usuarios."
                : "No se pudieron cargar los usuarios."
            );
          }

          setUsuarios(
            Array.isArray(data)
              ? data
              : []
          );
        } catch (errorCargar) {
          console.error(
            "Error al cargar usuarios:",
            errorCargar
          );

          setUsuarios([]);

          setError(
            errorCargar instanceof Error
              ? errorCargar.message
              : "No se pudieron cargar los usuarios."
          );
        } finally {
          setCargando(false);
        }
      },
      [
        token,
        busqueda,
        filtroRol,
        filtroEstado,
      ]
    );

  const cargarEstadisticas =
    useCallback(
      async (): Promise<void> => {
        if (!token) {
          return;
        }

        try {
          const respuesta =
            await fetch(
              `${API_URL}/api/admin/usuarios/estadisticas`,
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
              | EstadisticasUsuarios
              | RespuestaApi
            >(respuesta);

          if (!respuesta.ok) {
            const respuestaError =
              data as RespuestaApi;

            throw new Error(
              respuestaError.mensaje ||
                "No se pudieron cargar las estadísticas."
            );
          }

          setEstadisticas({
            ...estadisticasIniciales,
            ...(data as EstadisticasUsuarios),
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
      },
      [token]
    );

  useEffect(() => {
    const temporizador =
      window.setTimeout(() => {
        void cargarUsuarios();
      }, 350);

    return () => {
      window.clearTimeout(
        temporizador
      );
    };
  }, [cargarUsuarios]);

  useEffect(() => {
    void cargarEstadisticas();
  }, [cargarEstadisticas]);

  const esMismoAdministrador = (
    idUsuario: number
  ): boolean => {
    return (
      Number(
        administrador?.id_usuario
      ) === idUsuario
    );
  };

  const recargarTodo =
    async (): Promise<void> => {
      await Promise.all([
        cargarUsuarios(),
        cargarEstadisticas(),
      ]);
    };

  const verUsuario = async (
    usuario: UsuarioAdmin
  ): Promise<void> => {
    const avatarUrl =
      construirAvatarUrl(
        usuario.avatar
      );

    const nombreSeguro =
      escaparHtml(
        usuario.nombre
      );

    const emailSeguro =
      escaparHtml(
        usuario.email ||
          "No disponible"
      );

    const avatarHtml = avatarUrl
      ? `
        <img
          src="${avatarUrl}"
          alt="${nombreSeguro}"
          style="
            width: 90px;
            height: 90px;
            display: block;
            margin: 0 auto 15px;
            border-radius: 50%;
            object-fit: cover;
          "
        />
      `
      : `
        <div
          style="
            width: 90px;
            height: 90px;
            display: grid;
            place-items: center;
            margin: 0 auto 15px;
            border-radius: 50%;
            background: #2f4f38;
            color: #ffffff;
            font-size: 26px;
            font-weight: 800;
          "
        >
          ${escaparHtml(
            obtenerIniciales(
              usuario.nombre
            )
          )}
        </div>
      `;

    await Swal.fire({
      title: nombreSeguro,

      html: `
        <div class="admin-user-detail-modal">
          ${avatarHtml}

          <div>
            <strong>Correo</strong>

            <span>
              ${emailSeguro}
            </span>
          </div>

          <div>
            <strong>Rol</strong>

            <span>
              ${obtenerEtiquetaRol(
                usuario.rol
              )}
            </span>
          </div>

          <div>
            <strong>Estado</strong>

            <span>
              ${
                usuario.estado ===
                "activo"
                  ? "Activo"
                  : "Bloqueado"
              }
            </span>
          </div>

          <div>
            <strong>Premium</strong>

            <span>
              ${
                Number(
                  usuario.es_premium
                ) === 1
                  ? "Sí"
                  : "No"
              }
            </span>
          </div>

          <div>
            <strong>Registrado</strong>

            <span>
              ${formatearFecha(
                usuario.fecha_registro
              )}
            </span>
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
  };

  const editarUsuario = async (
    usuario: UsuarioAdmin
  ): Promise<void> => {
    const nombreSeguro =
      escaparHtml(
        usuario.nombre
      );

    const emailSeguro =
      escaparHtml(
        usuario.email || ""
      );

    const resultado =
      await Swal.fire<
        DatosEditarUsuario
      >({
        title: "Editar usuario",

        html: `
          <div class="admin-swal-form">
            <label for="admin-edit-nombre">
              Nombre
            </label>

            <input
              id="admin-edit-nombre"
              class="swal2-input"
              type="text"
              value="${nombreSeguro}"
              maxlength="150"
              autocomplete="off"
            />

            <label for="admin-edit-email">
              Correo electrónico
            </label>

            <input
              id="admin-edit-email"
              class="swal2-input"
              type="email"
              value="${emailSeguro}"
              maxlength="150"
              autocomplete="off"
            />

            <label for="admin-edit-rol">
              Rol
            </label>

            <select
              id="admin-edit-rol"
              class="swal2-select"
            >
              <option
                value="usuario"
                ${
                  usuario.rol ===
                  "usuario"
                    ? "selected"
                    : ""
                }
              >
                Usuario
              </option>

              <option
                value="investigador"
                ${
                  usuario.rol ===
                  "investigador"
                    ? "selected"
                    : ""
                }
              >
                Investigador
              </option>

              <option
                value="admin"
                ${
                  usuario.rol ===
                  "admin"
                    ? "selected"
                    : ""
                }
              >
                Administrador
              </option>
            </select>

            <label for="admin-edit-estado">
              Estado
            </label>

            <select
              id="admin-edit-estado"
              class="swal2-select"
            >
              <option
                value="activo"
                ${
                  usuario.estado ===
                  "activo"
                    ? "selected"
                    : ""
                }
              >
                Activo
              </option>

              <option
                value="bloqueado"
                ${
                  usuario.estado ===
                  "bloqueado"
                    ? "selected"
                    : ""
                }
              >
                Bloqueado
              </option>
            </select>
          </div>
        `,

        showCancelButton: true,

        confirmButtonText:
          "Guardar cambios",

        cancelButtonText:
          "Cancelar",

        confirmButtonColor:
          "#2f4f38",

        cancelButtonColor:
          "#8b948e",

        reverseButtons: true,

        customClass: {
          popup: "yolia-modal",
        },

        preConfirm: () => {
          const inputNombre =
            document.getElementById(
              "admin-edit-nombre"
            ) as HTMLInputElement | null;

          const inputEmail =
            document.getElementById(
              "admin-edit-email"
            ) as HTMLInputElement | null;

          const selectRol =
            document.getElementById(
              "admin-edit-rol"
            ) as HTMLSelectElement | null;

          const selectEstado =
            document.getElementById(
              "admin-edit-estado"
            ) as HTMLSelectElement | null;

          const nombre =
            inputNombre?.value.trim() ||
            "";

          const email =
            inputEmail?.value
              .trim()
              .toLowerCase() ||
            "";

          const rol =
            selectRol?.value as
              | RolUsuario
              | undefined;

          const estado =
            selectEstado?.value as
              | EstadoUsuario
              | undefined;

          if (!nombre) {
            Swal.showValidationMessage(
              "El nombre es obligatorio."
            );

            return false;
          }

          if (
            nombre.length < 3
          ) {
            Swal.showValidationMessage(
              "El nombre debe tener al menos 3 caracteres."
            );

            return false;
          }

          if (!email) {
            Swal.showValidationMessage(
              "El correo es obligatorio."
            );

            return false;
          }

          const emailValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
              email
            );

          if (!emailValido) {
            Swal.showValidationMessage(
              "Ingresa un correo electrónico válido."
            );

            return false;
          }

          if (
            !rol ||
            ![
              "usuario",
              "investigador",
              "admin",
            ].includes(rol)
          ) {
            Swal.showValidationMessage(
              "Selecciona un rol válido."
            );

            return false;
          }

          if (
            !estado ||
            ![
              "activo",
              "bloqueado",
            ].includes(estado)
          ) {
            Swal.showValidationMessage(
              "Selecciona un estado válido."
            );

            return false;
          }

          return {
            nombre,
            email,
            rol,
            estado,
          };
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
        usuario.id_usuario
      );

      const respuesta =
        await fetch(
          `${API_URL}/api/admin/usuarios/${usuario.id_usuario}`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${token}`,
            },

            body: JSON.stringify(
              resultado.value
            ),
          }
        );

      const data =
        await leerRespuesta<RespuestaApi>(
          respuesta
        );

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            "No se pudo actualizar el usuario."
        );
      }

      await recargarTodo();

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          "Usuario actualizado",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
      });
    } catch (errorActualizar) {
      await Swal.fire({
        title:
          "No se pudo actualizar",

        text:
          errorActualizar instanceof
          Error
            ? errorActualizar.message
            : "Ocurrió un problema inesperado.",

        icon: "error",

        confirmButtonColor:
          "#b85c50",
      });
    } finally {
      setCargandoAccion(null);
    }
  };

  const cambiarEstadoUsuario =
    async (
      usuario: UsuarioAdmin
    ): Promise<void> => {
      if (
        esMismoAdministrador(
          usuario.id_usuario
        )
      ) {
        await Swal.fire({
          title:
            "Acción no permitida",

          text:
            "No puedes bloquear tu propia cuenta.",

          icon: "warning",

          confirmButtonColor:
            "#2f4f38",
        });

        return;
      }

      const bloquear =
        usuario.estado ===
        "activo";

      const confirmacion =
        await Swal.fire({
          title: bloquear
            ? "¿Bloquear usuario?"
            : "¿Activar usuario?",

          text: bloquear
            ? "El usuario no podrá iniciar sesión mientras esté bloqueado."
            : "El usuario recuperará el acceso a su cuenta.",

          icon: "question",

          showCancelButton: true,

          confirmButtonText: bloquear
            ? "Sí, bloquear"
            : "Sí, activar",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor: bloquear
            ? "#b85c50"
            : "#2f4f38",

          cancelButtonColor:
            "#8b948e",

          reverseButtons: true,
        });

      if (
        !confirmacion.isConfirmed
      ) {
        return;
      }

      try {
        setCargandoAccion(
          usuario.id_usuario
        );

        const accion = bloquear
          ? "bloquear"
          : "activar";

        const respuesta =
          await fetch(
            `${API_URL}/api/admin/usuarios/${usuario.id_usuario}/${accion}`,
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
              "No se pudo cambiar el estado."
          );
        }

        await recargarTodo();

        await Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",

          title: bloquear
            ? "Usuario bloqueado"
            : "Usuario activado",

          showConfirmButton: false,
          timer: 2200,
          timerProgressBar: true,
        });
      } catch (errorEstado) {
        await Swal.fire({
          title:
            "No se pudo completar",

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

  const eliminarUsuario = async (
    usuario: UsuarioAdmin
  ): Promise<void> => {
    if (
      esMismoAdministrador(
        usuario.id_usuario
      )
    ) {
      await Swal.fire({
        title:
          "Acción no permitida",

        text:
          "No puedes eliminar tu propia cuenta.",

        icon: "warning",

        confirmButtonColor:
          "#2f4f38",
      });

      return;
    }

    const nombreSeguro =
      escaparHtml(
        usuario.nombre
      );

    const confirmacion =
      await Swal.fire({
        title:
          "¿Eliminar usuario?",

        html: `
          Se eliminará permanentemente la cuenta de
          <strong>${nombreSeguro}</strong>.
        `,

        icon: "warning",

        showCancelButton: true,

        confirmButtonText:
          "Sí, eliminar",

        cancelButtonText:
          "Cancelar",

        confirmButtonColor:
          "#b85c50",

        cancelButtonColor:
          "#8b948e",

        reverseButtons: true,
      });

    if (
      !confirmacion.isConfirmed
    ) {
      return;
    }

    try {
      setCargandoAccion(
        usuario.id_usuario
      );

      const respuesta =
        await fetch(
          `${API_URL}/api/admin/usuarios/${usuario.id_usuario}`,
          {
            method: "DELETE",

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
            "No se pudo eliminar el usuario."
        );
      }

      await recargarTodo();

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          "Usuario eliminado",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: true,
      });
    } catch (errorEliminar) {
      await Swal.fire({
        title:
          "No se pudo eliminar",

        text:
          errorEliminar instanceof Error
            ? errorEliminar.message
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
      <section className="admin-users-page">
        <header className="admin-dashboard-header">
          <div>
            <span className="admin-page-kicker">
              Gestión de cuentas
            </span>

            <h1>
              Usuarios
            </h1>

            <p>
              Consulta, edita, bloquea y
              administra las cuentas registradas
              en Yolia.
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

        <div className="admin-users-stats">
          <article className="admin-user-stat-card">
            <div>
              <Users size={21} />
            </div>

            <span>
              <small>
                Total de cuentas
              </small>

              <strong>
                {estadisticas.total}
              </strong>
            </span>
          </article>

          <article className="admin-user-stat-card">
            <div>
              <UserRound size={21} />
            </div>

            <span>
              <small>
                Usuarios
              </small>

              <strong>
                {estadisticas.usuarios}
              </strong>
            </span>
          </article>

          <article className="admin-user-stat-card">
            <div>
              <Crown size={21} />
            </div>

            <span>
              <small>
                Premium
              </small>

              <strong>
                {estadisticas.premium}
              </strong>
            </span>
          </article>

          <article className="admin-user-stat-card">
            <div>
              <CheckCircle2
                size={21}
              />
            </div>

            <span>
              <small>
                Activos
              </small>

              <strong>
                {estadisticas.activos}
              </strong>
            </span>
          </article>

          <article className="admin-user-stat-card danger">
            <div>
              <Ban size={21} />
            </div>

            <span>
              <small>
                Bloqueados
              </small>

              <strong>
                {estadisticas.bloqueados}
              </strong>
            </span>
          </article>
        </div>

        <section className="admin-dashboard-card">
          <div className="admin-users-toolbar">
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
                placeholder="Buscar por nombre o correo..."
                aria-label="Buscar usuario"
              />
            </div>

            <div className="admin-users-filters">
              <select
                value={filtroRol}
                onChange={(evento) =>
                  setFiltroRol(
                    evento.target.value
                  )
                }
                aria-label="Filtrar por rol"
              >
                <option value="">
                  Todos los roles
                </option>

                <option value="usuario">
                  Usuarios
                </option>

                <option value="investigador">
                  Investigadores
                </option>

                <option value="admin">
                  Administradores
                </option>
              </select>

              <select
                value={filtroEstado}
                onChange={(evento) =>
                  setFiltroEstado(
                    evento.target.value
                  )
                }
                aria-label="Filtrar por estado"
              >
                <option value="">
                  Todos los estados
                </option>

                <option value="activo">
                  Activos
                </option>

                <option value="bloqueado">
                  Bloqueados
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
                Cargando usuarios
              </h3>

              <p>
                Espera un momento mientras
                consultamos las cuentas.
              </p>
            </div>
          ) : error ? (
            <div className="admin-empty-state">
              <Ban size={34} />

              <h3>
                No se pudieron cargar
              </h3>

              <p>
                {error}
              </p>

              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => {
                  void recargarTodo();
                }}
              >
                <RefreshCw
                  size={17}
                />

                Reintentar
              </button>
            </div>
          ) : usuarios.length === 0 ? (
            <div className="admin-empty-state">
              <Users size={34} />

              <h3>
                No hay resultados
              </h3>

              <p>
                No se encontraron usuarios con
                los filtros seleccionados.
              </p>
            </div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>Usuario</th>
                    <th>Rol</th>
                    <th>Premium</th>
                    <th>Estado</th>
                    <th>Registro</th>
                    <th>Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {usuarios.map(
                    (usuario) => {
                      const avatarUrl =
                        construirAvatarUrl(
                          usuario.avatar
                        );

                      const cargandoEstaFila =
                        cargandoAccion ===
                        usuario.id_usuario;

                      const esCuentaActual =
                        esMismoAdministrador(
                          usuario.id_usuario
                        );

                      return (
                        <tr
                          key={
                            usuario.id_usuario
                          }
                        >
                          <td>
                            <div className="admin-user-cell">
                              {avatarUrl ? (
                                <img
                                  src={
                                    avatarUrl
                                  }
                                  alt={
                                    usuario.nombre
                                  }
                                  loading="lazy"
                                />
                              ) : (
                                <span className="admin-user-avatar-fallback">
                                  {obtenerIniciales(
                                    usuario.nombre
                                  )}
                                </span>
                              )}

                              <div>
                                <strong>
                                  {
                                    usuario.nombre
                                  }
                                </strong>

                                <small>
                                  <Mail
                                    size={13}
                                  />

                                  {usuario.email ||
                                    "Sin correo"}
                                </small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`admin-role-badge ${usuario.rol}`}
                            >
                              {usuario.rol ===
                              "admin" ? (
                                <ShieldCheck
                                  size={13}
                                />
                              ) : (
                                <UserRound
                                  size={13}
                                />
                              )}

                              {obtenerEtiquetaRol(
                                usuario.rol
                              )}
                            </span>
                          </td>

                          <td>
                            {Number(
                              usuario.es_premium
                            ) === 1 ? (
                              <span className="admin-premium-badge">
                                <Crown
                                  size={13}
                                />

                                Premium
                              </span>
                            ) : (
                              <span className="admin-free-badge">
                                Gratuito
                              </span>
                            )}
                          </td>

                          <td>
                            <span
                              className={`admin-account-status ${usuario.estado}`}
                            >
                              {usuario.estado ===
                              "activo"
                                ? "Activo"
                                : "Bloqueado"}
                            </span>
                          </td>

                          <td>
                            {formatearFecha(
                              usuario.fecha_registro
                            )}
                          </td>

                          <td>
                            <div className="admin-user-actions">
                              <button
                                type="button"
                                title="Ver usuario"
                                aria-label={`Ver usuario ${usuario.nombre}`}
                                onClick={() => {
                                  void verUsuario(
                                    usuario
                                  );
                                }}
                              >
                                <Eye
                                  size={16}
                                />
                              </button>

                              <button
                                type="button"
                                title="Editar usuario"
                                aria-label={`Editar usuario ${usuario.nombre}`}
                                disabled={
                                  cargandoEstaFila
                                }
                                onClick={() => {
                                  void editarUsuario(
                                    usuario
                                  );
                                }}
                              >
                                <Pencil
                                  size={16}
                                />
                              </button>

                              <button
                                type="button"
                                className={
                                  usuario.estado ===
                                  "activo"
                                    ? "warning"
                                    : "success"
                                }
                                title={
                                  esCuentaActual
                                    ? "No puedes bloquear tu propia cuenta"
                                    : usuario.estado ===
                                        "activo"
                                      ? "Bloquear usuario"
                                      : "Activar usuario"
                                }
                                aria-label={
                                  usuario.estado ===
                                  "activo"
                                    ? `Bloquear usuario ${usuario.nombre}`
                                    : `Activar usuario ${usuario.nombre}`
                                }
                                disabled={
                                  cargandoEstaFila ||
                                  esCuentaActual
                                }
                                onClick={() => {
                                  void cambiarEstadoUsuario(
                                    usuario
                                  );
                                }}
                              >
                                {usuario.estado ===
                                "activo" ? (
                                  <Ban
                                    size={16}
                                  />
                                ) : (
                                  <CheckCircle2
                                    size={16}
                                  />
                                )}
                              </button>

                              <button
                                type="button"
                                className="danger"
                                title={
                                  esCuentaActual
                                    ? "No puedes eliminar tu propia cuenta"
                                    : "Eliminar usuario"
                                }
                                aria-label={`Eliminar usuario ${usuario.nombre}`}
                                disabled={
                                  cargandoEstaFila ||
                                  esCuentaActual
                                }
                                onClick={() => {
                                  void eliminarUsuario(
                                    usuario
                                  );
                                }}
                              >
                                {cargandoEstaFila ? (
                                  <LoaderCircle
                                    size={16}
                                    className="admin-spin"
                                  />
                                ) : (
                                  <Trash2
                                    size={16}
                                  />
                                )}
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