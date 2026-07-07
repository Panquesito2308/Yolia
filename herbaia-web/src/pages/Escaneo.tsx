export default function Perfil() {
  return (
    <main style={{ padding: "130px 24px 60px", minHeight: "100vh" }}>
      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
        }}
      >
        <h1 style={{ color: "#214c37", marginBottom: "12px", fontSize: "40px" }}>
          Perfil
        </h1>

        <p style={{ color: "#5f6d64", lineHeight: 1.8, marginBottom: "26px" }}>
          Esta sección puede usarse más adelante para historial, favoritos,
          plantas guardadas y configuraciones del usuario.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "24px",
              border: "1px solid #e4ebe5",
              boxShadow: "0 8px 18px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ color: "#214c37", marginBottom: "8px" }}>Consultas</h3>
            <p style={{ color: "#607066" }}>0 registradas</p>
          </div>

          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "24px",
              border: "1px solid #e4ebe5",
              boxShadow: "0 8px 18px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ color: "#214c37", marginBottom: "8px" }}>Favoritas</h3>
            <p style={{ color: "#607066" }}>0 guardadas</p>
          </div>

          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "24px",
              border: "1px solid #e4ebe5",
              boxShadow: "0 8px 18px rgba(0,0,0,0.05)",
            }}
          >
            <h3 style={{ color: "#214c37", marginBottom: "8px" }}>Actividad</h3>
            <p style={{ color: "#607066" }}>Sin actividad reciente</p>
          </div>
        </div>
      </div>
    </main>
  );
}