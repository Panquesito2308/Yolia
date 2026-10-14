import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

import { API_URL } from "../config/api";

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validar que exista el token
    if (!token) {
      await Swal.fire({
        title: "Enlace inválido",
        text: "El enlace de recuperación no contiene un token válido.",
        icon: "error",
        confirmButtonColor: "#d62828",
      });

      return;
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      await Swal.fire({
        title: "Contraseña muy corta",
        text: "La contraseña debe tener al menos 6 caracteres.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });

      return;
    }

    // Validar que coincidan
    if (password !== confirmar) {
      await Swal.fire({
        title: "Las contraseñas no coinciden",
        text: "Verifica ambos campos.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });

      return;
    }

    try {
      setLoading(true);

      const respuesta = await fetch(
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      let data: {
        mensaje?: string;
      } = {};

      try {
        data = await respuesta.json();
      } catch {
        // La API no devolvió JSON
      }

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            "No se pudo actualizar la contraseña."
        );
      }

      await Swal.fire({
        title: "Contraseña actualizada",
        text: "Ahora puedes iniciar sesión con tu nueva contraseña.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
        confirmButtonText: "Iniciar sesión",
        allowOutsideClick: false,
      });

      navigate("/login", {
        replace: true,
      });
    } catch (error: unknown) {
      console.error(
        "Error al restablecer contraseña:",
        error
      );

      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la contraseña.";

      await Swal.fire({
        title: "Ocurrió un problema",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#d62828",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={page}>
      <div style={card}>
        <h1 style={title}>
          Nueva contraseña
        </h1>

        <p style={subtitle}>
          Escribe y confirma tu nueva contraseña.
        </p>

        <form
          onSubmit={enviar}
          style={formStyle}
        >
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            style={input}
            minLength={6}
            autoComplete="new-password"
            required
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmar}
            onChange={(e) =>
              setConfirmar(e.target.value)
            }
            style={input}
            minLength={6}
            autoComplete="new-password"
            required
            disabled={loading}
          />

          <button
            type="submit"
            style={{
              ...button,
              opacity: loading ? 0.7 : 1,
              cursor: loading
                ? "not-allowed"
                : "pointer",
            }}
            disabled={loading}
          >
            {loading
              ? "Guardando..."
              : "Actualizar contraseña"}
          </button>
        </form>
      </div>
    </main>
  );
}

/* ==========================================
   ESTILOS
========================================== */

const page: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background:
    "linear-gradient(180deg, #f6f3ea 0%, #eef6f0 100%)",
  padding: "120px 20px 40px",
};

const card: React.CSSProperties = {
  width: "100%",
  maxWidth: "460px",
  background: "#fff",
  borderRadius: "24px",
  padding: "32px",
  boxShadow:
    "0 12px 24px rgba(0,0,0,0.06)",
  border: "1px solid #e2ebe4",
};

const title: React.CSSProperties = {
  color: "#214c37",
  marginTop: 0,
  marginBottom: "10px",
};

const subtitle: React.CSSProperties = {
  color: "#617066",
  marginBottom: "22px",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "14px",
};

const input: React.CSSProperties = {
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid #d8e3da",
  outline: "none",
  fontSize: "16px",
  fontFamily: "inherit",
  boxSizing: "border-box",
};

const button: React.CSSProperties = {
  border: "none",
  background: "#2f6f4f",
  color: "#fff",
  borderRadius: "12px",
  padding: "14px 16px",
  fontWeight: 700,
  fontSize: "16px",
  fontFamily: "inherit",
};