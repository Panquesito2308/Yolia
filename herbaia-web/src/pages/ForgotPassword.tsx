import { useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

import { API_URL } from "../config/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const correo = email.trim().toLowerCase();

    if (!correo) {
      await Swal.fire({
        title: "Correo requerido",
        text: "Escribe el correo electrónico asociado a tu cuenta.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });

      return;
    }

    try {
      setLoading(true);

      const respuesta = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: correo,
          }),
        }
      );

      let data: any = {};

      try {
        data = await respuesta.json();
      } catch {
        data = {};
      }

      if (!respuesta.ok) {
        throw new Error(
          data.mensaje ||
            data.message ||
            "No se pudo generar el enlace de recuperación."
        );
      }

      await Swal.fire({
        title: "Revisa tu correo",
        text:
          "Si existe una cuenta asociada a ese correo, recibirás un enlace para cambiar tu contraseña. Revisa también la carpeta de spam.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      setEmail("");

      /*
       * Solo para desarrollo.
       * No deberías mostrar resetLink en producción.
       */
      if (data.resetLink) {
        console.log(
          "Link temporal de recuperación:",
          data.resetLink
        );
      }
    } catch (error) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo procesar la solicitud.";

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
        <div style={iconContainer}>
          <span style={icon}>🔐</span>
        </div>

        <h1 style={title}>
          Recuperar contraseña
        </h1>

        <p style={subtitle}>
          Escribe el correo electrónico asociado a tu cuenta.
          Te enviaremos un enlace para restablecer tu contraseña.
        </p>

        <form
          onSubmit={enviar}
          style={formStyle}
        >
          <div style={field}>
            <label
              htmlFor="forgot-email"
              style={label}
            >
              Correo electrónico
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              style={input}
              autoComplete="email"
              disabled={loading}
              required
            />
          </div>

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
              ? "Enviando..."
              : "Enviar enlace de recuperación"}
          </button>
        </form>

        <div style={separator} />

        <p style={footerText}>
          ¿Recordaste tu contraseña?{" "}
          <Link
            to="/login"
            style={link}
          >
            Inicia sesión
          </Link>
        </p>

        <p style={securityText}>
          Por seguridad, el enlace de recuperación será
          temporal y solo podrá utilizarse para cambiar la
          contraseña de tu cuenta.
        </p>
      </div>
    </main>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background:
    "linear-gradient(180deg, #f6f3ea 0%, #eef6f0 100%)",
  padding: "120px 20px 50px",
};

const card: React.CSSProperties = {
  width: "100%",
  maxWidth: "480px",
  background: "#ffffff",
  borderRadius: "24px",
  padding: "36px",
  boxShadow:
    "0 18px 50px rgba(24, 51, 38, 0.08)",
  border: "1px solid #e2ebe4",
};

const iconContainer: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  marginBottom: "18px",
};

const icon: React.CSSProperties = {
  width: "58px",
  height: "58px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  borderRadius: "18px",
  background: "#edf6f0",
  fontSize: "26px",
};

const title: React.CSSProperties = {
  color: "#183326",
  margin: "0 0 12px",
  textAlign: "center",
  fontSize: "30px",
};

const subtitle: React.CSSProperties = {
  color: "#66756c",
  margin: "0 0 28px",
  lineHeight: 1.7,
  textAlign: "center",
};

const formStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "18px",
};

const field: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const label: React.CSSProperties = {
  color: "#31513f",
  fontWeight: 700,
  fontSize: "14px",
};

const input: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid #d4dfd7",
  outline: "none",
  color: "#283a31",
  background: "#ffffff",
  fontSize: "15px",
};

const button: React.CSSProperties = {
  width: "100%",
  minHeight: "50px",
  border: "none",
  background: "#2f6f4f",
  color: "#ffffff",
  borderRadius: "12px",
  padding: "14px 16px",
  fontWeight: 700,
  fontSize: "15px",
};

const separator: React.CSSProperties = {
  height: "1px",
  background: "#e9eeea",
  margin: "26px 0 20px",
};

const footerText: React.CSSProperties = {
  margin: 0,
  color: "#617066",
  textAlign: "center",
};

const link: React.CSSProperties = {
  color: "#2f6f4f",
  fontWeight: 700,
  textDecoration: "none",
};

const securityText: React.CSSProperties = {
  margin: "22px 0 0",
  padding: "14px 16px",
  borderRadius: "12px",
  color: "#708078",
  background: "#f6f9f7",
  fontSize: "12px",
  lineHeight: 1.6,
  textAlign: "center",
};