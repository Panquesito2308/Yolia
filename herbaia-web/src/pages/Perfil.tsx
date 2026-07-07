import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { cerrarSesion, obtenerToken, obtenerUsuarioSesion } from "../utils/auth";

export default function Perfil() {
  const navigate = useNavigate();
  const usuario = obtenerUsuarioSesion();
  const token = obtenerToken();

  const [form, setForm] = useState({
    nombre: usuario?.nombre || "",
    email: usuario?.email || "",
    telefono: usuario?.telefono || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    passwordActual: "",
    passwordNuevo: "",
    confirmarPassword: "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [loadingPerfil, setLoadingPerfil] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [loadingAvatar, setLoadingAvatar] = useState(false);

  const iniciales = useMemo(() => {
    if (!usuario?.nombre) return "U";

    return usuario.nombre
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0].toUpperCase())
      .join("");
  }, [usuario?.nombre]);

  const avatarUrl = useMemo(() => {
    if (avatarPreview) return avatarPreview;

    if (usuario?.avatar) {
      return `http://localhost:3000/uploads/avatars/${usuario.avatar}`;
    }

    return null;
  }, [avatarPreview, usuario?.avatar]);

  const cambiarValor = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const cambiarValorPassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
  };

  const seleccionarAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];

    if (!archivo) return;

    const tiposPermitidos = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

    if (!tiposPermitidos.includes(archivo.type)) {
      Swal.fire({
        title: "Formato no permitido",
        text: "Solo puedes subir imágenes JPG, PNG o WEBP.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

    if (archivo.size > 2 * 1024 * 1024) {
      Swal.fire({
        title: "Imagen muy pesada",
        text: "La imagen no debe superar los 2MB.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

    setAvatarFile(archivo);
    setAvatarPreview(URL.createObjectURL(archivo));
  };

  const subirAvatar = async () => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (!avatarFile) {
      await Swal.fire({
        title: "Selecciona una imagen",
        text: "Primero elige una foto para subir.",
        icon: "info",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

    try {
      setLoadingAvatar(true);

      const formData = new FormData();
      formData.append("avatar", avatarFile);

      const respuesta = await fetch("http://localhost:3000/api/auth/avatar", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo actualizar la foto");
      }

      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      setAvatarFile(null);
      setAvatarPreview(null);

      await Swal.fire({
        title: "Foto actualizada",
        text: "Tu foto de perfil se guardó correctamente.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      window.location.reload();
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo subir la foto.",
        icon: "error",
        confirmButtonColor: "#d62828",
      });
    } finally {
      setLoadingAvatar(false);
    }
  };

  const guardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoadingPerfil(true);

      const respuesta = await fetch("http://localhost:3000/api/auth/perfil", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo actualizar el perfil");
      }

      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      await Swal.fire({
        title: "Perfil actualizado",
        text: "Tus datos se guardaron correctamente.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      window.location.reload();
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo actualizar el perfil",
        icon: "error",
        confirmButtonColor: "#d62828",
      });
    } finally {
      setLoadingPerfil(false);
    }
  };

  const guardarPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (passwordForm.passwordNuevo.length < 6) {
      await Swal.fire({
        title: "Contraseña muy corta",
        text: "La nueva contraseña debe tener al menos 6 caracteres.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

    if (passwordForm.passwordNuevo !== passwordForm.confirmarPassword) {
      await Swal.fire({
        title: "Las contraseñas no coinciden",
        text: "Verifica la nueva contraseña.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

    try {
      setLoadingPassword(true);

      const respuesta = await fetch(
        "http://localhost:3000/api/auth/cambiar-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            passwordActual: passwordForm.passwordActual,
            passwordNuevo: passwordForm.passwordNuevo,
          }),
        }
      );

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo cambiar la contraseña");
      }

      setPasswordForm({
        passwordActual: "",
        passwordNuevo: "",
        confirmarPassword: "",
      });

      await Swal.fire({
        title: "Contraseña actualizada",
        text: "Tu contraseña fue cambiada correctamente.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo cambiar la contraseña",
        icon: "error",
        confirmButtonColor: "#d62828",
      });
    } finally {
      setLoadingPassword(false);
    }
  };

  const salir = async () => {
    const result = await Swal.fire({
      title: "¿Cerrar sesión?",
      text: "Tu sesión actual se cerrará.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#2f6f4f",
      cancelButtonColor: "#d62828",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    cerrarSesion();
    navigate("/login");
    window.location.reload();
  };

  if (!usuario) {
    return (
      <main style={page}>
        <div style={card}>
          <h1 style={title}>Perfil</h1>
          <p style={text}>No has iniciado sesión.</p>
          <button style={button} onClick={() => navigate("/login")}>
            Ir a login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main style={page}>
      <div style={container}>
        <section style={card}>
          <div style={profileHeader}>
            <div style={avatarBox}>
              {avatarUrl ? (
                <img src={avatarUrl} alt={usuario.nombre} style={avatarImage} />
              ) : (
                <span style={avatarInitials}>{iniciales}</span>
              )}
            </div>

            <div>
              <h1 style={title}>Mi perfil</h1>
              <p style={subtitle}>
                Administra tu información personal dentro de HerbaIA.
              </p>
            </div>
          </div>

          <div style={avatarActions}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={seleccionarAvatar}
              style={fileInput}
              id="avatarInput"
            />

            <label htmlFor="avatarInput" style={secondaryButton}>
              Elegir foto
            </label>

            <button
              type="button"
              style={button}
              onClick={subirAvatar}
              disabled={loadingAvatar}
            >
              {loadingAvatar ? "Subiendo..." : "Guardar foto"}
            </button>
          </div>
        </section>

        <section style={card}>
          <h2 style={sectionTitle}>Información personal</h2>

          <form onSubmit={guardarPerfil} style={formStyle}>
            <label style={label}>Nombre</label>
            <input
              type="text"
              name="nombre"
              value={form.nombre}
              onChange={cambiarValor}
              style={input}
              required
            />

            <label style={label}>Correo electrónico</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={cambiarValor}
              style={input}
              required
            />

            <label style={label}>Teléfono</label>
            <input
              type="text"
              name="telefono"
              value={form.telefono}
              onChange={cambiarValor}
              style={input}
            />

            <button type="submit" style={button} disabled={loadingPerfil}>
              {loadingPerfil ? "Guardando..." : "Guardar cambios"}
            </button>
          </form>
        </section>

        <section style={card}>
          <h2 style={sectionTitle}>Cambiar contraseña</h2>

          <form onSubmit={guardarPassword} style={formStyle}>
            <label style={label}>Contraseña actual</label>
            <input
              type="password"
              name="passwordActual"
              value={passwordForm.passwordActual}
              onChange={cambiarValorPassword}
              style={input}
              required
            />

            <label style={label}>Nueva contraseña</label>
            <input
              type="password"
              name="passwordNuevo"
              value={passwordForm.passwordNuevo}
              onChange={cambiarValorPassword}
              style={input}
              required
            />

            <label style={label}>Confirmar nueva contraseña</label>
            <input
              type="password"
              name="confirmarPassword"
              value={passwordForm.confirmarPassword}
              onChange={cambiarValorPassword}
              style={input}
              required
            />

            <button type="submit" style={button} disabled={loadingPassword}>
              {loadingPassword ? "Actualizando..." : "Cambiar contraseña"}
            </button>
          </form>
        </section>

        <section style={card}>
          <h2 style={sectionTitle}>Sesión</h2>
          <p style={text}>
            <strong>Usuario:</strong> {usuario.nombre}
          </p>
          <p style={text}>
            <strong>Email:</strong> {usuario.email || "-"}
          </p>
          <p style={text}>
            <strong>Teléfono:</strong> {usuario.telefono || "-"}
          </p>

          <button style={dangerButton} onClick={salir}>
            Cerrar sesión
          </button>
        </section>
      </div>
    </main>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #f6f3ea 0%, #eef6f0 100%)",
  padding: "120px 20px 60px",
};

const container: React.CSSProperties = {
  maxWidth: "980px",
  margin: "0 auto",
  display: "grid",
  gridTemplateColumns: "1fr",
  gap: "24px",
};

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 12px 24px rgba(0,0,0,0.06)",
  border: "1px solid #e2ebe4",
};

const profileHeader: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "22px",
  marginBottom: "22px",
};

const avatarBox: React.CSSProperties = {
  width: "96px",
  height: "96px",
  borderRadius: "50%",
  background: "#edf7f0",
  border: "3px solid #2f6f4f",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  flexShrink: 0,
};

const avatarImage: React.CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const avatarInitials: React.CSSProperties = {
  color: "#214c37",
  fontWeight: 800,
  fontSize: "34px",
};

const avatarActions: React.CSSProperties = {
  display: "flex",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const fileInput: React.CSSProperties = {
  display: "none",
};

const title: React.CSSProperties = {
  color: "#214c37",
  marginBottom: "10px",
};

const sectionTitle: React.CSSProperties = {
  color: "#214c37",
  marginBottom: "10px",
};

const subtitle: React.CSSProperties = {
  color: "#617066",
  marginBottom: "0",
};

const text: React.CSSProperties = {
  color: "#617066",
  marginBottom: "10px",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const label: React.CSSProperties = {
  color: "#214c37",
  fontWeight: 700,
};

const input: React.CSSProperties = {
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid #d8e3da",
  outline: "none",
};

const button: React.CSSProperties = {
  border: "none",
  background: "#2f6f4f",
  color: "#fff",
  borderRadius: "12px",
  padding: "14px 16px",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButton: React.CSSProperties = {
  background: "#edf7f0",
  color: "#2f6f4f",
  borderRadius: "12px",
  padding: "14px 16px",
  fontWeight: 700,
  cursor: "pointer",
};

const dangerButton: React.CSSProperties = {
  border: "none",
  background: "#d62828",
  color: "#fff",
  borderRadius: "12px",
  padding: "14px 16px",
  fontWeight: 700,
  cursor: "pointer",
  marginTop: "18px",
};