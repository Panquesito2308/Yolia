import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  Crown,
  Database,
  Eye,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
} from "lucide-react";

import { Link } from "react-router-dom";

import AdBanner from "../components/AdBanner";

import "../styles/informativas.css";

const pilares = [
  {
    titulo: "¿Qué es Yolia?",
    texto:
      "Yolia es una plataforma digital orientada a la consulta organizada de información sobre plantas medicinales, sus usos tradicionales, formas de preparación y advertencias.",
    icono: Leaf,
    numero: "01",
  },
  {
    titulo: "Objetivo del proyecto",
    texto:
      "Facilitar el acceso a información clara, visual y comprensible para que las personas conozcan mejor distintas plantas medicinales.",
    icono: Target,
    numero: "02",
  },
  {
    titulo: "Tecnología aplicada",
    texto:
      "La plataforma combina desarrollo web, aplicación móvil, base de datos, funciones inteligentes y reconocimiento de plantas mediante imágenes.",
    icono: Lightbulb,
    numero: "03",
  },
  {
    titulo: "Proyección de Yolia",
    texto:
      "El proyecto está preparado para crecer con nuevas plantas, categorías, investigadores, idiomas, funciones Premium y herramientas de inteligencia artificial.",
    icono: Smartphone,
    numero: "04",
  },
];

const capacidades = [
  {
    titulo: "Catálogo medicinal",
    texto:
      "Consulta plantas organizadas por categorías, nombre común y nombre científico.",
    icono: Database,
  },
  {
    titulo: "Reconocimiento móvil",
    texto:
      "La aplicación móvil permitirá identificar plantas mediante la cámara.",
    icono: Search,
  },
  {
    titulo: "Información revisada",
    texto:
      "El sistema contempla participación de investigadores y centros de investigación.",
    icono: BadgeCheck,
  },
  {
    titulo: "Modelo Premium",
    texto:
      "Yolia integra suscripciones, beneficios exclusivos y administración mediante Stripe.",
    icono: Crown,
  },
];

const etapas = [
  {
    etapa: "01",
    titulo: "Consulta digital",
    texto:
      "Creación del catálogo web con plantas medicinales, categorías, favoritos y detalles.",
  },
  {
    etapa: "02",
    titulo: "Información organizada",
    texto:
      "Integración de una base de datos administrable con plantas, síntomas, usuarios e investigadores.",
  },
  {
    etapa: "03",
    titulo: "Reconocimiento de plantas",
    texto:
      "Entrenamiento de un modelo para identificar plantas desde la aplicación móvil.",
  },
  {
    etapa: "04",
    titulo: "Funciones inteligentes",
    texto:
      "Incorporación gradual de recomendaciones, historial y herramientas de inteligencia artificial.",
  },
  {
    etapa: "05",
    titulo: "Crecimiento del proyecto",
    texto:
      "Expansión hacia más regiones, nuevas plantas, idiomas y colaboración con instituciones.",
  },
];

export default function SobreHerbaIA() {
  return (
    <main className="info-page sobre-yolia-page">
      {/* =================================================
          HERO
      ================================================= */}

      <section className="info-hero sobre-yolia-hero">
        <div className="info-hero-pattern" />

        <div className="info-hero-glow info-hero-glow-one" />

        <div className="info-hero-glow info-hero-glow-two" />

        <div className="info-container info-hero-content">
          <span className="info-badge">
            <Sparkles size={15} />

            Conoce el proyecto
          </span>

          <h1 className="info-title">
            Tecnología y conocimiento medicinal en un solo lugar
          </h1>

          <p className="info-subtitle">
            Yolia es una plataforma diseñada para acercar la información sobre
            plantas medicinales de una manera visual, moderna, organizada y
            accesible desde web y móvil.
          </p>

          <div className="info-hero-points">
            <span>
              <Leaf size={17} />
              Plantas medicinales
            </span>

            <span>
              <Bot size={17} />
              Inteligencia artificial
            </span>

            <span>
              <ShieldCheck size={17} />
              Consulta responsable
            </span>
          </div>

          <div className="sobre-hero-actions">
            <Link
              to="/catalogo"
              className="info-primary-button"
            >
              Explorar catálogo

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/premium"
              className="info-secondary-button"
            >
              Conocer Premium
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================
          MISIÓN
      ================================================= */}

      <section className="sobre-mision-section">
        <div className="info-container">
          <div className="sobre-mision-layout">
            <div className="sobre-mision-visual">
              <div className="sobre-mision-circle sobre-mision-circle-one" />

              <div className="sobre-mision-circle sobre-mision-circle-two" />

              <div className="sobre-mision-icon">
                <HeartHandshake size={52} />
              </div>

              <div className="sobre-mision-card sobre-mision-card-top">
                <Leaf size={18} />
                Conocimiento medicinal
              </div>

              <div className="sobre-mision-card sobre-mision-card-bottom">
                <BadgeCheck size={18} />
                Información organizada
              </div>
            </div>

            <div className="info-section-heading info-section-heading-left">
              <span className="info-section-label">
                Nuestra misión
              </span>

              <h2>
                Hacer más accesible el conocimiento sobre plantas medicinales
              </h2>

              <p>
                Yolia busca que las personas puedan consultar información sobre
                plantas medicinales desde una plataforma clara y sencilla, sin
                presentar el contenido de forma confusa o desorganizada.
              </p>

              <p>
                El proyecto combina tecnología, diseño y organización de datos
                para construir una herramienta útil tanto para usuarios como
                para investigadores y administradores.
              </p>

              <div className="sobre-mision-points">
                <span>
                  <CheckCircle2 size={18} />
                  Consulta visual y sencilla
                </span>

                <span>
                  <CheckCircle2 size={18} />
                  Información organizada por categorías
                </span>

                <span>
                  <CheckCircle2 size={18} />
                  Desarrollo pensado para web y móvil
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          PILARES
      ================================================= */}

      <section className="sobre-pilares-section">
        <div className="info-container">
          <div className="info-section-heading">
            <span className="info-section-label">
              Bases del proyecto
            </span>

            <h2>
              Los pilares que forman Yolia
            </h2>

            <p>
              La plataforma se construye a partir de cuatro elementos
              principales: información, organización, tecnología y crecimiento.
            </p>
          </div>

          <div className="sobre-pilares-grid">
            {pilares.map((pilar, index) => {
              const Icono = pilar.icono;

              return (
                <article
                  key={pilar.titulo}
                  className={`sobre-pilar-card ${
                    index === 0
                      ? "sobre-pilar-card-featured"
                      : ""
                  }`}
                >
                  <div className="sobre-pilar-top">
                    <div className="sobre-pilar-icon">
                      <Icono size={25} />
                    </div>

                    <span>
                      {pilar.numero}
                    </span>
                  </div>

                  <h3>
                    {pilar.titulo}
                  </h3>

                  <p>
                    {pilar.texto}
                  </p>

                  <div className="sobre-pilar-decoration">
                    <Leaf size={48} />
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
          CAPACIDADES
      ================================================= */}

      <section className="sobre-capacidades-section">
        <div className="info-container">
          <div className="sobre-capacidades-layout">
            <div className="info-section-heading info-section-heading-left">
              <span className="info-section-label">
                Plataforma integral
              </span>

              <h2>
                Funciones pensadas para diferentes tipos de usuarios
              </h2>

              <p>
                Yolia integra herramientas para usuarios, investigadores y
                administradores, manteniendo toda la información centralizada.
              </p>

              <Link
                to="/categorias"
                className="sobre-inline-button"
              >
                Explorar categorías

                <ArrowRight size={17} />
              </Link>
            </div>

            <div className="sobre-capacidades-grid">
              {capacidades.map((capacidad) => {
                const Icono = capacidad.icono;

                return (
                  <article
                    key={capacidad.titulo}
                    className="sobre-capacidad-card"
                  >
                    <div className="sobre-capacidad-icon">
                      <Icono size={22} />
                    </div>

                    <div>
                      <h3>
                        {capacidad.titulo}
                      </h3>

                      <p>
                        {capacidad.texto}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          EVOLUCIÓN
      ================================================= */}

      <section className="sobre-timeline-section">
        <div className="info-container">
          <div className="info-section-heading">
            <span className="info-section-label">
              Evolución
            </span>

            <h2>
              El camino de crecimiento de Yolia
            </h2>

            <p>
              El proyecto está diseñado para desarrollarse por etapas y agregar
              nuevas funciones conforme aumente su catálogo y comunidad.
            </p>
          </div>

          <div className="sobre-timeline">
            {etapas.map((item, index) => (
              <article
                key={item.etapa}
                className="sobre-timeline-item"
              >
                <div className="sobre-timeline-marker">
                  <span>
                    {item.etapa}
                  </span>
                </div>

                <div className="sobre-timeline-content">
                  <small>
                    Etapa {index + 1}
                  </small>

                  <h3>
                    {item.titulo}
                  </h3>

                  <p>
                    {item.texto}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================
          VISIÓN
      ================================================= */}

      <section className="info-highlight-section">
        <div className="info-container">
          <div className="info-highlight sobre-vision-box">
            <div className="sobre-vision-copy">
              <span className="info-mini-badge">
                <Eye size={15} />

                Visión
              </span>

              <h2 className="info-section-title">
                Construir una experiencia medicinal más visual y útil
              </h2>

              <p className="info-text">
                La visión de Yolia es aprovechar la tecnología para organizar,
                presentar y ampliar el conocimiento sobre plantas medicinales,
                sin sustituir la atención profesional.
              </p>
            </div>

            <div className="info-points">
              <div className="info-point">
                <span>
                  <CheckCircle2 size={16} />
                </span>

                <p>
                  Catálogo de plantas medicinales
                </p>
              </div>

              <div className="info-point">
                <span>
                  <CheckCircle2 size={16} />
                </span>

                <p>
                  Preparación, advertencias y usos tradicionales
                </p>
              </div>

              <div className="info-point">
                <span>
                  <CheckCircle2 size={16} />
                </span>

                <p>
                  Reconocimiento de plantas desde la aplicación móvil
                </p>
              </div>

              <div className="info-point">
                <span>
                  <CheckCircle2 size={16} />
                </span>

                <p>
                  Plataforma lista para incorporar nuevas funciones
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          PREMIUM
      ================================================= */}

      <section className="sobre-premium-section">
        <div className="info-container">
          <div className="sobre-premium-card">
            <div className="sobre-premium-icon">
              <Crown size={29} />
            </div>

            <div className="sobre-premium-copy">
              <span>
                Yolia Premium
              </span>

              <h2>
                Una experiencia más completa y sin anuncios
              </h2>

              <p>
                Yolia también cuenta con un modelo Premium que permite
                desbloquear beneficios adicionales en web y móvil.
              </p>
            </div>

            <Link
              to="/premium"
              className="sobre-premium-button"
            >
              Ver beneficios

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
            <Sparkles size={15} />

            Conoce Yolia
          </span>

          <h2>
            Explora una nueva forma de consultar plantas medicinales
          </h2>

          <p>
            Navega por el catálogo, consulta las categorías y descubre las
            funciones que forman parte de la plataforma.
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