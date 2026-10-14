import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import { Link } from "react-router-dom";

import AdBanner from "../components/AdBanner";

import "../styles/informativas.css";

const consejos = [
  {
    titulo: "Identifica correctamente la planta",

    texto:
      "Antes de usar cualquier planta medicinal, asegúrate de reconocerla correctamente y no confundirla con otras especies.",

    icono: Leaf,

    numero: "01",
  },
  {
    titulo: "Consulta la forma de preparación",

    texto:
      "Cada planta puede tener una preparación distinta, por lo que es importante revisar cómo se utiliza tradicionalmente.",

    icono: CheckCircle2,

    numero: "02",
  },
  {
    titulo: "Respeta advertencias y contraindicaciones",

    texto:
      "Aunque sean plantas medicinales, no todas son adecuadas para todas las personas. Las advertencias deben revisarse siempre.",

    icono: ShieldAlert,

    numero: "03",
  },
  {
    titulo: "Evita excesos",

    texto:
      "El uso excesivo de ciertas plantas puede causar efectos no deseados. La información debe consultarse con responsabilidad.",

    icono: AlertTriangle,

    numero: "04",
  },
  {
    titulo: "No sustituye atención médica",

    texto:
      "La información mostrada es de consulta y apoyo. No sustituye diagnóstico, tratamiento ni supervisión profesional.",

    icono: Stethoscope,

    numero: "05",
  },
  {
    titulo: "Verifica alergias o sensibilidad",

    texto:
      "Si existe antecedente de alergias o sensibilidad, es importante tener precaución antes de consumir o aplicar una planta.",

    icono: HeartPulse,

    numero: "06",
  },
];

export default function Consejos() {
  return (
    <main className="info-page consejos-page">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="info-hero consejos-hero">
        <div className="info-hero-pattern" />

        <div className="info-hero-glow info-hero-glow-one" />

        <div className="info-hero-glow info-hero-glow-two" />

        <div className="info-container info-hero-content">
          <span className="info-badge">
            <Sparkles size={15} />
            Uso responsable
          </span>

          <h1 className="info-title">
            Consejos para consultar plantas medicinales con mayor seguridad
          </h1>

          <p className="info-subtitle">
            Algunas consideraciones importantes para utilizar la información
            sobre plantas medicinales con criterio, precaución y responsabilidad.
          </p>

          <div className="info-hero-points">
            <span>
              <ShieldCheck size={17} />
              Consulta clara
            </span>

            <span>
              <Leaf size={17} />
              Uso tradicional
            </span>

            <span>
              <Stethoscope size={17} />
              No sustituye atención médica
            </span>
          </div>
        </div>
      </section>

      {/* =================================================
          INTRODUCCIÓN
      ================================================= */}

      <section className="info-intro-section">
        <div className="info-container">
          <div className="info-intro-layout">
            <div className="info-section-heading info-section-heading-left">
              <span className="info-section-label">
                Antes de utilizar una planta
              </span>

              <h2>
                La información medicinal debe consultarse con responsabilidad
              </h2>

              <p>
                Que una planta tenga un uso tradicional no significa que sea
                adecuada para todas las personas o situaciones. Revisa siempre
                su identificación, preparación y advertencias.
              </p>
            </div>

            <div className="info-intro-stat">
              <strong>6</strong>

              <span>
                recomendaciones esenciales
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          CONSEJOS
      ================================================= */}

      <section className="info-section consejos-section">
        <div className="info-container">
          <div className="consejos-grid consejos-grid-modern">
            {consejos.map((consejo, index) => {
              const Icono = consejo.icono;

              return (
                <article
                  key={consejo.titulo}
                  className={`info-card consejo-card ${
                    index === 0
                      ? "consejo-card-featured"
                      : ""
                  }`}
                >
                  <div className="consejo-card-top">
                    <div className="consejo-icon">
                      <Icono size={24} />
                    </div>

                    <span className="consejo-number">
                      {consejo.numero}
                    </span>
                  </div>

                  <div className="consejo-content">
                    <h2>
                      {consejo.titulo}
                    </h2>

                    <p>
                      {consejo.texto}
                    </p>
                  </div>

                  <div
                    className="consejo-card-decoration"
                    aria-hidden="true"
                  >
                    <Leaf size={42} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================
          ANUNCIO
      ================================================= */}

      <AdBanner className="info-ad-banner" />

      {/* =================================================
          AVISO IMPORTANTE
      ================================================= */}

      <section className="info-highlight-section">
        <div className="info-container">
          <div className="warning-box warning-box-modern">
            <div className="warning-icon">
              <AlertTriangle size={30} />
            </div>

            <div className="warning-content">
              <span>
                Aviso importante
              </span>

              <h2>
                Yolia es una plataforma informativa
              </h2>

              <p>
                La información mostrada sirve como consulta y apoyo. No
                sustituye un diagnóstico, tratamiento ni supervisión
                profesional. Ante síntomas persistentes, embarazo, alergias,
                enfermedades crónicas o uso de medicamentos, busca orientación
                médica.
              </p>
            </div>

            <Link
              to="/sobre"
              className="warning-button"
            >
              Conocer Yolia
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================
          CTA FINAL
      ================================================= */}

      <section className="info-final-cta">
        <div className="info-final-pattern" />

        <div className="info-container info-final-content">
          <span className="info-badge info-badge-dark">
            <ShieldCheck size={15} />
            Consulta con responsabilidad
          </span>

          <h2>
            Explora el catálogo y revisa la información completa de cada planta
          </h2>

          <p>
            Consulta usos tradicionales, partes utilizadas, categorías y
            advertencias desde una sola plataforma.
          </p>

          <div className="info-final-actions">
            <Link
              to="/catalogo"
              className="info-primary-button"
            >
              Explorar catálogo
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/categorias"
              className="info-secondary-button"
            >
              Ver categorías
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}