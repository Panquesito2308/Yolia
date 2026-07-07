import { useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const respuesta = await fetch("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo generar el enlace");
      }

await Swal.fire({
  title: "Revisa tu correo",
  text: "Te enviamos un enlace para cambiar tu contraseña. Revisa tu bandeja de entrada o spam.",
  icon: "success",
  confirmButtonColor: "#2f6f4f"
});


      console.log("Link temporal:", data.resetLink);
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo procesar la solicitud",
        icon: "error",
        confirmButtonColor: "#d62828"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={page}>
      <div style={card}>
        <h1 style={title}>Recuperar contraseña</h1>
        <p style={subtitle}>
          Escribe tu correo y generaremos un enlace para restablecer tu contraseña.
        </p>

        <form onSubmit={enviar} style={formStyle}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={input}
            required
          />

          <button type="submit" style={button} disabled={loading}>
            {loading ? "Generando..." : "Generar enlace"}
          </button>
        </form>

        <p style={footerText}>
          ¿Recordaste tu contraseña?{" "}
          <Link to="/login" style={link}>
            Inicia sesión
          </Link>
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
  background: "linear-gradient(180deg, #f6f3ea 0%, #eef6f0 100%)",
  padding: "120px 20px 40px",
};

const card: React.CSSProperties = {
  width: "100%",
  maxWidth: "460px",
  background: "#fff",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 12px 24px rgba(0,0,0,0.06)",
  border: "1px solid #e2ebe4",
};

const title: React.CSSProperties = {
  color: "#214c37",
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

const footerText: React.CSSProperties = {
  marginTop: "18px",
  color: "#617066",
  textAlign: "center",
};

const link: React.CSSProperties = {
  color: "#2f6f4f",
  fontWeight: 700,
  textDecoration: "none",
};