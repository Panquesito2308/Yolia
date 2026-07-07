import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      await Swal.fire({
        title: "Contraseña muy corta",
        text: "La contraseña debe tener al menos 6 caracteres.",
        icon: "warning",
        confirmButtonColor: "#2f6f4f",
      });
      return;
    }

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

      const respuesta = await fetch("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          token,
          password
        })
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo actualizar la contraseña");
      }

      await Swal.fire({
        title: "Contraseña actualizada",
        text: "Ahora puedes iniciar sesión con tu nueva contraseña.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      navigate("/login");
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo actualizar la contraseña",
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
        <h1 style={title}>Nueva contraseña</h1>
        <p style={subtitle}>Escribe y confirma tu nueva contraseña.</p>

        <form onSubmit={enviar} style={formStyle}>
          <input
            type="password"
            placeholder="Nueva contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
            required
          />

          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            style={input}
            required
          />

          <button type="submit" style={button} disabled={loading}>
            {loading ? "Guardando..." : "Actualizar contraseña"}
          </button>
        </form>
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