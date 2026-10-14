import { Link } from "react-router-dom";
import "../styles/guiaEscaneo.css";

const recomendaciones = [
  {
    numero: "01",
    titulo: "Usa buena iluminación",
    descripcion:
      "Toma la fotografía en un lugar iluminado. Evita sombras fuertes, oscuridad o luz directa que queme los detalles.",
  },
  {
    numero: "02",
    titulo: "Enfoca correctamente",
    descripcion:
      "Procura que la hoja, flor, fruto o tallo aparezcan nítidos y ocupen la mayor parte de la imagen.",
  },
  {
    numero: "03",
    titulo: "Captura una sola planta",
    descripcion:
      "Evita fotografiar varias especies al mismo tiempo, ya que la inteligencia artificial podría confundirse.",
  },
  {
    numero: "04",
    titulo: "Utiliza un fondo sencillo",
    descripcion:
      "Busca un fondo limpio y evita que aparezcan demasiados objetos detrás de la planta.",
  },
  {
    numero: "05",
    titulo: "Prueba diferentes ángulos",
    descripcion:
      "Puedes tomar fotografías de las hojas, flores, frutos y tallos para obtener una identificación más precisa.",
  },
  {
    numero: "06",
    titulo: "Verifica el resultado",
    descripcion:
      "El resultado es una estimación. Antes de consumir o utilizar una planta, confirma su identidad con una persona experta.",
  },
];

export default function GuiaEscaneo() {
  return (
    <main className="scan-guide-page">
      <section className="scan-guide-hero">
        <div className="scan-guide-hero-content">
          <span className="scan-guide-badge">Guía de identificación</span>

          <h1>
            Obtén mejores resultados al escanear una planta
          </h1>

          <p>
            Sigue estas recomendaciones para que la cámara pueda capturar
            correctamente las características visibles de la planta.
          </p>

          <div className="scan-guide-hero-actions">
            <Link to="/escaneo" className="scan-guide-primary-button">
              Ir al escaneo
              <span aria-hidden="true">→</span>
            </Link>

            <Link to="/catalogo" className="scan-guide-secondary-button">
              Explorar catálogo
            </Link>
          </div>
        </div>

        <div className="scan-guide-camera-card">
          <div className="scan-guide-camera-frame">
            <span className="corner corner-top-left" />
            <span className="corner corner-top-right" />
            <span className="corner corner-bottom-left" />
            <span className="corner corner-bottom-right" />

            <div className="scan-guide-camera-icon">🌿</div>

            <strong>Coloca la planta dentro del recuadro</strong>

            <small>
              Asegúrate de que se vea completa, enfocada y con buena luz.
            </small>
          </div>
        </div>
      </section>

      <section className="scan-guide-container">
        <div className="scan-guide-heading">
          <span>Antes de escanear</span>

          <h2>Consejos para una buena fotografía</h2>

          <p>
            La calidad de la imagen influye directamente en el resultado
            generado por la inteligencia artificial.
          </p>
        </div>

        <div className="scan-guide-grid">
          {recomendaciones.map((recomendacion) => (
            <article
              className="scan-guide-card"
              key={recomendacion.numero}
            >
              <span className="scan-guide-card-number">
                {recomendacion.numero}
              </span>

              <h3>{recomendacion.titulo}</h3>

              <p>{recomendacion.descripcion}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="scan-guide-example-section">
        <div className="scan-guide-example-content">
          <div>
            <span className="scan-guide-section-label">
              Comparación rápida
            </span>

            <h2>Una buena fotografía mejora la identificación</h2>

            <p>
              Evita imágenes borrosas, oscuras, lejanas o con varias plantas
              dentro del mismo encuadre.
            </p>
          </div>

          <div className="scan-guide-comparison">
            <article className="scan-guide-example bad">
              <div className="scan-guide-example-image">
                <span>✕</span>
                🌿
              </div>

              <h3>Fotografía incorrecta</h3>

              <ul>
                <li>Poca iluminación</li>
                <li>Imagen desenfocada</li>
                <li>Planta demasiado lejos</li>
              </ul>
            </article>

            <article className="scan-guide-example good">
              <div className="scan-guide-example-image">
                <span>✓</span>
                🌿
              </div>

              <h3>Fotografía recomendada</h3>

              <ul>
                <li>Buena iluminación</li>
                <li>Detalles visibles</li>
                <li>Una sola planta</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="scan-guide-warning-section">
        <div className="scan-guide-warning-icon">!</div>

        <div>
          <h2>El resultado no es una identificación definitiva</h2>

          <p>
            La inteligencia artificial puede equivocarse, especialmente cuando
            existen plantas visualmente similares. No consumas ni prepares una
            planta basándote únicamente en el resultado obtenido.
          </p>

          <Link to="/aviso-medico">
            Consultar aviso médico
          </Link>
        </div>
      </section>

      <section className="scan-guide-final">
        <div>
          <span>¿Todo listo?</span>

          <h2>Identifica tu planta desde la aplicación móvil</h2>

          <p>
            Coloca la planta frente a la cámara y sigue las recomendaciones de
            esta guía.
          </p>
        </div>

        <Link to="/escaneo" className="scan-guide-primary-button">
          Comenzar
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}