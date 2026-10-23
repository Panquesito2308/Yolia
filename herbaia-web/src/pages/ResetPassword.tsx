import { useState, type CSSProperties, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { API_URL } from "../config/api";

const VERDE = "#2f6f4f";
const ROJO = "#b84a4a";

function longitudEnBytes(texto: string) {
  return new TextEncoder().encode(texto).length;
}

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [intento, setIntento] = useState(false);

  const reglas = [
    { texto: "8 caracteres o más", cumple: password.length >= 8 },
    { texto: "Una letra mayúscula (A-Z)", cumple: /[A-Z]/.test(password) },
    { texto: "Una letra minúscula (a-z)", cumple: /[a-z]/.test(password) },
    { texto: "Al menos un número (0-9)", cumple: /[0-9]/.test(password) },
    { texto: "Un símbolo como @, # o !", cumple: /[^A-Za-z0-9\s]/.test(password) },
  ];
  const longitudPermitida = longitudEnBytes(password) <= 72;
  const passwordValida = reglas.every((regla) => regla.cumple) && longitudPermitida;
  const coinciden = confirmar.length > 0 && password === confirmar;
  const formularioValido = passwordValida && coinciden;

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIntento(true);
    if (loading || !formularioValido) return;

    if (!token) {
      await Swal.fire({
        title: "Enlace inválido",
        text: "Este enlace no es válido. Solicita uno nuevo para cambiar tu contraseña.",
        icon: "error",
        confirmButtonColor: ROJO,
      });
      return;
    }

    try {
      setLoading(true);
      const respuesta = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ token, password }),
      });
      let data: { mensaje?: string; message?: string } = {};
      try {
        data = await respuesta.json();
      } catch {
        // La respuesta puede no contener JSON.
      }
      if (!respuesta.ok) {
        throw new Error(data.mensaje || data.message || "No se pudo cambiar tu contraseña.");
      }
      await Swal.fire({
        title: "Contraseña actualizada",
        text: "Ya puedes iniciar sesión con tu nueva contraseña.",
        icon: "success",
        confirmButtonColor: VERDE,
        confirmButtonText: "Iniciar sesión",
        allowOutsideClick: false,
      });
      navigate("/login", { replace: true });
    } catch (error: unknown) {
      const mensaje = error instanceof TypeError
        ? "No pudimos conectarnos. Revisa tu conexión e inténtalo nuevamente."
        : error instanceof Error ? error.message : "No se pudo cambiar tu contraseña.";
      await Swal.fire({ title: "Ocurrió un problema", text: mensaje, icon: "error", confirmButtonColor: ROJO });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={page}>
      <div style={card}>
        <div style={iconContainer} aria-hidden="true">🔐</div>
        <h1 style={title}>Nueva contraseña</h1>
        <p style={subtitle}>Crea una contraseña nueva para volver a entrar a Yolia.</p>

        <form onSubmit={enviar} style={formStyle} noValidate>
          <div style={field}>
            <label htmlFor="nueva-password" style={label}>Nueva contraseña</label>
            <div style={{ ...inputWrap, borderColor: (intento || password.length > 0) && !passwordValida ? ROJO : "#d8e3da" }}>
              <input
                id="nueva-password"
                type={mostrarPassword ? "text" : "password"}
                placeholder="Escribe tu nueva contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={input}
                autoComplete="new-password"
                disabled={loading}
                aria-invalid={(intento || password.length > 0) && !passwordValida}
              />
              <button type="button" style={eyeButton} onClick={() => setMostrarPassword(!mostrarPassword)} disabled={loading} aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {mostrarPassword ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <p style={example}>Ejemplo: <strong>PlantaVerde2026!</strong> (crea una diferente).</p>
          </div>

          <div style={rulesBox}>
            <p style={rulesTitle}>Tu contraseña debe tener:</p>
            {reglas.map((regla) => (
              <div key={regla.texto} style={ruleRow}>
                <span aria-hidden="true" style={{ ...ruleIcon, color: regla.cumple ? VERDE : "#9aa69e" }}>{regla.cumple ? "✓" : "○"}</span>
                <span style={{ color: regla.cumple ? VERDE : "#617066", fontWeight: regla.cumple ? 600 : 400 }}>{regla.texto}</span>
              </div>
            ))}
            {!longitudPermitida && <p style={errorText}>Tu contraseña es demasiado larga.</p>}
          </div>

          <div style={field}>
            <label htmlFor="confirmar-password" style={label}>Confirmar contraseña</label>
            <div style={{ ...inputWrap, borderColor: confirmar ? (coinciden ? VERDE : ROJO) : "#d8e3da" }}>
              <input
                id="confirmar-password"
                type={mostrarConfirmar ? "text" : "password"}
                placeholder="Escribe otra vez tu contraseña"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                style={input}
                autoComplete="new-password"
                disabled={loading}
                aria-invalid={confirmar.length > 0 && !coinciden}
              />
              <button type="button" style={eyeButton} onClick={() => setMostrarConfirmar(!mostrarConfirmar)} disabled={loading} aria-label={mostrarConfirmar ? "Ocultar confirmación" : "Mostrar confirmación"}>
                {mostrarConfirmar ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            {confirmar.length > 0 && (
              <p style={{ ...feedback, color: coinciden ? VERDE : ROJO }} aria-live="polite">
                {coinciden ? "✓ Las contraseñas coinciden" : "✕ Las contraseñas no coinciden"}
              </p>
            )}
            {intento && !confirmar && <p style={errorText}>Confirma tu contraseña.</p>}
          </div>

          <button type="submit" style={{ ...button, opacity: loading || !formularioValido ? 0.55 : 1, cursor: loading || !formularioValido ? "not-allowed" : "pointer" }} disabled={loading || !formularioValido}>
            {loading ? "Guardando..." : "Actualizar contraseña"}
          </button>
        </form>
      </div>
    </main>
  );
}

const page: CSSProperties = { minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "linear-gradient(180deg, #f6f3ea 0%, #eef6f0 100%)", padding: "120px 20px 40px" };
const card: CSSProperties = { width: "100%", maxWidth: "460px", background: "#fff", borderRadius: "24px", padding: "32px", boxShadow: "0 12px 24px rgba(0,0,0,0.06)", border: "1px solid #e2ebe4", boxSizing: "border-box" };
const iconContainer: CSSProperties = { fontSize: "28px", textAlign: "center", marginBottom: "12px" };
const title: CSSProperties = { color: "#214c37", margin: "0 0 10px", textAlign: "center" };
const subtitle: CSSProperties = { color: "#617066", margin: "0 0 22px", lineHeight: 1.6, textAlign: "center" };
const formStyle: CSSProperties = { display: "flex", flexDirection: "column", gap: "17px" };
const field: CSSProperties = { display: "flex", flexDirection: "column", gap: "8px" };
const label: CSSProperties = { color: "#31513f", fontWeight: 700, fontSize: "14px" };
const inputWrap: CSSProperties = { display: "flex", alignItems: "center", border: "1px solid #d8e3da", borderRadius: "12px", background: "#fff", overflow: "hidden" };
const input: CSSProperties = { minWidth: 0, flex: 1, padding: "14px 12px", border: "none", outline: "none", fontSize: "15px", fontFamily: "inherit", boxSizing: "border-box" };
const eyeButton: CSSProperties = { border: "none", background: "transparent", color: VERDE, fontWeight: 700, padding: "10px", cursor: "pointer", fontSize: "12px" };
const example: CSSProperties = { color: "#708078", fontSize: "12px", margin: 0 };
const rulesBox: CSSProperties = { background: "#f6f9f7", border: "1px solid #e2ebe4", padding: "15px", borderRadius: "14px" };
const rulesTitle: CSSProperties = { color: "#31513f", fontSize: "14px", fontWeight: 700, margin: "0 0 12px" };
const ruleRow: CSSProperties = { display: "flex", gap: "10px", alignItems: "center", fontSize: "13px", marginTop: "9px" };
const ruleIcon: CSSProperties = { fontSize: "18px", width: "18px", textAlign: "center", flexShrink: 0 };
const feedback: CSSProperties = { margin: 0, fontSize: "13px", fontWeight: 600 };
const errorText: CSSProperties = { color: ROJO, margin: "8px 0 0", fontSize: "12px" };
const button: CSSProperties = { border: "none", background: VERDE, color: "#fff", borderRadius: "12px", padding: "14px 16px", fontWeight: 700, fontSize: "16px", fontFamily: "inherit" };
