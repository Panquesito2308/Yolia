import "../styles/informativas.css";

export default function SobreHerbaIA() {
  return (
    <main className="info-page">
      <section className="info-hero">
        <div className="info-container">
          <span className="info-badge">Conoce el proyecto</span>
          <h1 className="info-title">Sobre Yolia</h1>
          <p className="info-subtitle">
            Un espacio digital pensado para acercar el conocimiento de las
            plantas medicinales de una manera visual, moderna y accesible.
          </p>
        </div>
      </section>

      <section className="info-section">
        <div className="info-container info-grid">
          <div className="info-card">
            <h2>🌿 ¿Qué es Yolia?</h2>
            <p>
              HerbaIA es un proyecto orientado a la consulta de plantas
              medicinales, donde el usuario puede explorar información básica
              sobre especies herbales, sus usos tradicionales, formas de
              preparación y advertencias.
            </p>
          </div>

          <div className="info-card">
            <h2>🎯 Objetivo</h2>
            <p>
              El objetivo principal es ofrecer una experiencia clara, visual y
              organizada para que las personas puedan conocer mejor distintas
              plantas medicinales y consultar información de forma sencilla.
            </p>
          </div>

          <div className="info-card">
            <h2>💡 Enfoque del proyecto</h2>
            <p>
              HerbaIA combina una presentación moderna con contenido herbal,
              buscando que la consulta se sienta cercana, atractiva y fácil de
              navegar tanto en web como en móvil.
            </p>
          </div>

          <div className="info-card">
            <h2>📱 Proyección</h2>
            <p>
              El proyecto está pensado para crecer a futuro con versión móvil,
              escaneo por imagen, favoritos, historial, categorías más amplias y
              nuevas funciones de consulta.
            </p>
          </div>
        </div>
      </section>

      <section className="info-highlight-section">
        <div className="info-container">
          <div className="info-highlight">
            <div>
              <span className="info-mini-badge">Visión</span>
              <h2 className="info-section-title">
                Una experiencia herbal más visual y útil
              </h2>
              <p className="info-text">
                La intención de HerbaIA es que la tecnología sirva como apoyo
                para organizar y presentar información sobre plantas medicinales
                de una forma mucho más comprensible para cualquier usuario.
              </p>
            </div>

            <div className="info-points">
              <div className="info-point">
                <span>✔</span>
                <p>Catálogo de plantas medicinales</p>
              </div>
              <div className="info-point">
                <span>✔</span>
                <p>Preparación, advertencias y detalles de uso</p>
              </div>
              <div className="info-point">
                <span>✔</span>
                <p>Diseño pensado para web y móvil</p>
              </div>
              <div className="info-point">
                <span>✔</span>
                <p>Estructura lista para crecer con nuevas funciones</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}