import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  Camera,
  Mail,
  Save,
  UserRound,
} from "lucide-react";

import Swal from "sweetalert2";

import AdminLayout from "../../layouts/AdminLayout";

import {
  API_URL,
} from "../../config/api";

import "../../styles/adminPerfil.css";

interface UsuarioSesion {
  id_usuario?: number;
  nombre?: string;
  email?: string;
  telefono?: string;
  avatar?: string | null;
  rol?: string;
}

interface RespuestaActualizarPerfil {
  mensaje?: string;
  usuario?: UsuarioSesion;
}

const obtenerUsuarioGuardado =
  (): UsuarioSesion => {
    try {
      const usuario =
        localStorage.getItem(
          "usuario"
        );

      if (!usuario) {
        return {};
      }

      return JSON.parse(
        usuario
      ) as UsuarioSesion;
    } catch {
      return {};
    }
  };

const construirAvatarUrl = (
  avatar?: string | null
): string | null => {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:") ||
    avatar.startsWith("blob:")
  ) {
    return avatar;
  }

  const ruta =
    avatar.replace(/^\/+/, "");

  if (
    ruta.startsWith("uploads/")
  ) {
    return `${API_URL}/${ruta}`;
  }

  return `${API_URL}/uploads/avatars/${ruta}`;
};

export default function AdminPerfil() {
  const usuarioGuardado =
    useMemo(
      obtenerUsuarioGuardado,
      []
    );

  const [
    nombre,
    setNombre,
  ] =
    useState(
      usuarioGuardado.nombre || ""
    );

  const [
    email,
    setEmail,
  ] =
    useState(
      usuarioGuardado.email || ""
    );

  const [
    telefono,
    setTelefono,
  ] =
    useState(
      usuarioGuardado.telefono || ""
    );

  const [
    archivoAvatar,
    setArchivoAvatar,
  ] =
    useState<File | null>(
      null
    );

  const [
    vistaPrevia,
    setVistaPrevia,
  ] =
    useState<string | null>(
      construirAvatarUrl(
        usuarioGuardado.avatar
      )
    );

  const [
    guardando,
    setGuardando,
  ] =
    useState(false);

  useEffect(() => {
    return () => {
      if (
        vistaPrevia?.startsWith(
          "blob:"
        )
      ) {
        URL.revokeObjectURL(
          vistaPrevia
        );
      }
    };
  }, [vistaPrevia]);

  const seleccionarAvatar = (
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const archivo =
      event.target.files?.[0];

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
      void Swal.fire({
        icon: "warning",
        title: "Formato no permitido",
        text:
          "Selecciona una imagen JPG, PNG o WEBP.",
        confirmButtonColor:
          "#315c45",
      });

      event.target.value = "";

      return;
    }

    const limite =
      5 * 1024 * 1024;

    if (
      archivo.size > limite
    ) {
      void Swal.fire({
        icon: "warning",
        title:
          "Imagen demasiado grande",
        text:
          "La imagen debe pesar menos de 5 MB.",
        confirmButtonColor:
          "#315c45",
      });

      event.target.value = "";

      return;
    }

    if (
      vistaPrevia?.startsWith(
        "blob:"
      )
    ) {
      URL.revokeObjectURL(
        vistaPrevia
      );
    }

    setArchivoAvatar(
      archivo
    );

    setVistaPrevia(
      URL.createObjectURL(
        archivo
      )
    );
  };

  const guardarPerfil =
    async (
      event:
        FormEvent<HTMLFormElement>
    ): Promise<void> => {
      event.preventDefault();

      const nombreLimpio =
        nombre.trim();

      const emailLimpio =
        email.trim();

      if (
        nombreLimpio.length < 3
      ) {
        await Swal.fire({
          icon: "warning",
          title:
            "Nombre no válido",
          text:
            "Escribe un nombre de al menos 3 caracteres.",
          confirmButtonColor:
            "#315c45",
        });

        return;
      }

      if (!emailLimpio) {
        await Swal.fire({
          icon: "warning",
          title:
            "Correo requerido",
          text:
            "Escribe tu correo electrónico.",
          confirmButtonColor:
            "#315c45",
        });

        return;
      }

      const token =
        localStorage.getItem(
          "token"
        );

      if (!token) {
        await Swal.fire({
          icon: "error",
          title:
            "Sesión no válida",
          text:
            "Inicia sesión nuevamente.",
          confirmButtonColor:
            "#315c45",
        });

        return;
      }

      setGuardando(true);

      try {
        const formulario =
          new FormData();

        formulario.append(
          "nombre",
          nombreLimpio
        );

        formulario.append(
          "email",
          emailLimpio
        );

        formulario.append(
          "telefono",
          telefono.trim()
        );

        if (archivoAvatar) {
          formulario.append(
            "avatar",
            archivoAvatar
          );
        }

        const respuesta =
          await fetch(
            `${API_URL}/api/auth/actualizar`,
            {
              method: "PUT",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },

              body: formulario,
            }
          );

        const datos =
          await respuesta.json() as
            RespuestaActualizarPerfil;

        if (!respuesta.ok) {
          throw new Error(
            datos.mensaje ||
              "No se pudo actualizar el perfil."
          );
        }

        const usuarioActualizado: UsuarioSesion =
          {
            ...usuarioGuardado,
            ...datos.usuario,
            nombre:
              datos.usuario?.nombre ||
              nombreLimpio,
            email:
              datos.usuario?.email ||
              emailLimpio,
            telefono:
              datos.usuario?.telefono ||
              telefono.trim(),
          };

        localStorage.setItem(
          "usuario",
          JSON.stringify(
            usuarioActualizado
          )
        );

        window.dispatchEvent(
          new Event(
            "sesionActualizada"
          )
        );

        setArchivoAvatar(null);

        setVistaPrevia(
          construirAvatarUrl(
            usuarioActualizado.avatar
          )
        );

        await Swal.fire({
          icon: "success",
          title:
            "Perfil actualizado",
          text:
            datos.mensaje ||
            "Los cambios se guardaron correctamente.",
          confirmButtonColor:
            "#315c45",
        });
      } catch (error) {
        const mensaje =
          error instanceof Error
            ? error.message
            : "Ocurrió un error al actualizar el perfil.";

        await Swal.fire({
          icon: "error",
          title:
            "No se pudo actualizar",
          text: mensaje,
          confirmButtonColor:
            "#315c45",
        });
      } finally {
        setGuardando(false);
      }
    };

  const iniciales =
    nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) =>
        parte
          .charAt(0)
          .toUpperCase()
      )
      .join("") || "A";

  return (
    <AdminLayout>
      <section className="admin-profile-page">
        <div className="admin-profile-heading">
          <div>
            <span>
              Cuenta administrativa
            </span>

            <h1>
              Editar perfil
            </h1>

            <p>
              Actualiza tus datos personales y
              la fotografía de tu cuenta.
            </p>
          </div>
        </div>

        <form
          className="admin-profile-form"
          onSubmit={
            guardarPerfil
          }
        >
          <div className="admin-profile-avatar-card">
            <div className="admin-profile-avatar">
              {vistaPrevia ? (
                <img
                  src={vistaPrevia}
                  alt="Avatar del administrador"
                />
              ) : (
                <span>
                  {iniciales}
                </span>
              )}
            </div>

            <div className="admin-profile-avatar-info">
              <h2>
                Fotografía de perfil
              </h2>

              <p>
                Formatos permitidos:
                JPG, PNG y WEBP.
                Máximo 5 MB.
              </p>

              <label
                className="admin-profile-upload"
                htmlFor="admin-avatar"
              >
                <Camera size={18} />

                Cambiar fotografía
              </label>

              <input
                id="admin-avatar"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={
                  seleccionarAvatar
                }
                hidden
              />
            </div>
          </div>

          <div className="admin-profile-fields">
            <div className="admin-profile-field">
              <label htmlFor="admin-nombre">
                Nombre completo
              </label>

              <div className="admin-profile-input">
                <UserRound
                  size={19}
                />

                <input
                  id="admin-nombre"
                  type="text"
                  value={nombre}
                  onChange={(event) => {
                    setNombre(
                      event.target.value
                    );
                  }}
                  placeholder="Nombre completo"
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="admin-profile-field">
              <label htmlFor="admin-email">
                Correo electrónico
              </label>

              <div className="admin-profile-input">
                <Mail
                  size={19}
                />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(
                      event.target.value
                    );
                  }}
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="admin-profile-field">
              <label htmlFor="admin-telefono">
                Teléfono
              </label>

              <div className="admin-profile-input">
                <span className="admin-profile-phone-icon">
                  #
                </span>

                <input
                  id="admin-telefono"
                  type="tel"
                  value={telefono}
                  onChange={(event) => {
                    setTelefono(
                      event.target.value
                    );
                  }}
                  placeholder="Número telefónico"
                  autoComplete="tel"
                />
              </div>
            </div>

            <div className="admin-profile-field">
              <label>
                Rol de la cuenta
              </label>

              <div className="admin-profile-readonly">
                Administrador
              </div>
            </div>
          </div>

          <div className="admin-profile-actions">
            <button
              type="submit"
              className="admin-profile-save"
              disabled={guardando}
            >
              <Save size={18} />

              {guardando
                ? "Guardando..."
                : "Guardar cambios"}
            </button>
          </div>
        </form>
      </section>
    </AdminLayout>
  );
}