import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const cambiarValor = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const enviarFormulario = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const respuesta = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo registrar el usuario");
      }

      await Swal.fire({
        title: "Registro exitoso",
        text: "Tu cuenta fue creada correctamente. Ahora puedes iniciar sesión.",
        icon: "success",
        confirmButtonColor: "#2f6f4f",
      });

      navigate("/login");
    } catch (error: any) {
      console.error(error);

      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo completar el registro",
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
        <h1 style={title}>Crear cuenta</h1>
        <p style={subtitle}>
          Regístrate para guardar tus plantas favoritas dentro de HerbaIA
        </p>

        <form onSubmit={enviarFormulario} style={formStyle}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={form.nombre}
            onChange={cambiarValor}
            style={input}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={form.email}
            onChange={cambiarValor}
            style={input}
          />

          <input
            type="text"
            name="telefono"
            placeholder="Número de teléfono"
            value={form.telefono}
            onChange={cambiarValor}
            style={input}
          />

          <input
            type="password"
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={cambiarValor}
            style={input}
            required
          />

          <button type="submit" style={button} disabled={loading}>
            {loading ? "Registrando..." : "Crear cuenta"}
          </button>
        </form>

        <p style={footerText}>
          ¿Ya tienes cuenta?{" "}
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