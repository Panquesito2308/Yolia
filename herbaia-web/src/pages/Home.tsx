import {
  ArrowRight,
  BadgeCheck,
  BookOpenText,
  Bot,
  Camera,
  CheckCircle2,
  Crown,
  Leaf,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useTranslation,
} from "react-i18next";

import heroPlantas from "../assets/plantas/hero-plantas.jpg";

import destacada1 from "../assets/plantas/manzanilla.jpg";
import destacada2 from "../assets/plantas/hierbabuena.jpg";
import destacada3 from "../assets/plantas/sabila.jpg";

import catDigestivas from "../assets/categorias/digestivas.png";
import catCalmantes from "../assets/categorias/calmantes.png";
import catCicatrizantes from "../assets/categorias/cicatrizantes.png";

import AdBanner from "../components/AdBanner";

import "../styles/home.css";

/* =====================================================
   DATOS DE ESTADÍSTICAS
===================================================== */
/* =====================================================

const estadisticas = [
  {
    valor: "50+",
    etiqueta: "plantas medicinales",
    icono: Leaf,
  },
  {
    valor: "5",
    etiqueta: "categorías principales",
    icono: Database,
  },
  {
    valor: "24/7",
    etiqueta: "consulta disponible",
    icono: BookOpenText,
  },
  {
    valor: "100%",
    etiqueta: "información organizada",
    icono: BadgeCheck,
  },
];
===================================================== */

/* =====================================================
   CARACTERÍSTICAS PRINCIPALES
===================================================== */

const caracteristicas = [
  {
    titulo:
      "Información botánica clara",

    texto:
      "Consulta nombres comunes y científicos, partes utilizadas, categorías y datos esenciales de cada planta.",

    icono: Leaf,

    clase:
      "home-bento-card--principal",
  },
  {
    titulo:
      "Preparación y uso tradicional",

    texto:
      "Revisa de forma ordenada cómo suele prepararse cada planta y qué parte se aprovecha tradicionalmente.",

    icono: BookOpenText,

    clase:
      "home-bento-card--preparacion",
  },
  {
    titulo:
      "Consulta responsable",

    texto:
      "Encuentra advertencias y recomendaciones para utilizar la información con mayor cuidado.",

    icono: ShieldCheck,

    clase:
      "home-bento-card--seguridad",
  },
];

/* =====================================================
   PLANTAS DESTACADAS
===================================================== */

const destacadas = [
  {
    id: 1,

    nombre:
      "Manzanilla",

    cientifico:
      "Matricaria chamomilla",

    categoria:
      "Digestiva",

    dato:
      "Parte utilizada: flores",

    uso:
      "Infusión calmante y digestiva",

    imagen:
      destacada1,
  },
  {
    id: 2,

    nombre:
      "Hierbabuena",

    cientifico:
      "Mentha × piperita",

    categoria:
      "Digestiva",

    dato:
      "Parte utilizada: hojas",

    uso:
      "Apoyo tradicional en malestares estomacales",

    imagen:
      destacada2,
  },
  {
    id: 3,

    nombre:
      "Sábila",

    cientifico:
      "Aloe vera",

    categoria:
      "Cicatrizante",

    dato:
      "Parte utilizada: gel de la hoja",

    uso:
      "Cuidado externo tradicional de la piel",

    imagen:
      destacada3,
  },
];

/* =====================================================
   CATEGORÍAS
===================================================== */

const categorias = [
  {
    nombre:
      "Digestivas",

    texto:
      "Plantas asociadas tradicionalmente con el bienestar estomacal.",

    cantidad:
      "12 plantas",

    imagen:
      catDigestivas,

    ruta:
      "/catalogo?categoria=Digestiva",

    clase:
      "home-category-card--wide",
  },
  {
    nombre:
      "Calmantes",

    texto:
      "Opciones herbales relacionadas con el descanso y la relajación.",

    cantidad:
      "9 plantas",

    imagen:
      catCalmantes,

    ruta:
      "/catalogo?categoria=Calmante",

    clase: "",
  },
  {
    nombre:
      "Cicatrizantes",

    texto:
      "Plantas utilizadas tradicionalmente en el cuidado externo.",

    cantidad:
      "8 plantas",

    imagen:
      catCicatrizantes,

    ruta:
      "/catalogo?categoria=Cicatrizante",

    clase: "",
  },
];

/* =====================================================
   COMPONENTE PRINCIPAL
===================================================== */

export default function Home() {
  const navigate =
    useNavigate();

  const { t } =
    useTranslation();
/* =====================================================

  const irASiguienteSeccion =
    (): void => {
      document
        .querySelector(
          ".home-stats-section"
        )
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    };
===================================================== */

  const navegarConTeclado = (
    event: React.KeyboardEvent<HTMLElement>,
    ruta: string
  ): void => {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      navigate(ruta);
    }
  };

  return (
    <main className="home-page">
      {/* =================================================
          HERO CON VIDEO
      ================================================= */}

      <section className="apple-hero home-video-hero">
        <div
          className="home-hero-poster"
          style={{
            backgroundImage:
              `url(${heroPlantas})`,
          }}
        />

        <video
          className="home-hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroPlantas}
          aria-hidden="true"
        >
          <source
            src="/videos/plantas-hero.mp4"
            type="video/mp4"
          />
        </video>

        <div className="apple-hero-overlay" />

        <div className="home-hero-light" />

        <div className="home-hero-grain" />

        <div className="apple-hero-content">
          <span className="apple-badge home-hero-animated home-delay-one">
            <Sparkles size={15} />

            {t("home.badge")}
          </span>

          <h1 className="apple-title home-hero-animated home-delay-two">
            {t("home.title")}
          </h1>

          <p className="apple-subtitle home-hero-animated home-delay-three">
            {t("home.subtitle")}
          </p>

          <div className="apple-buttons home-hero-animated home-delay-four">
            <Link
              to="/categorias"
              className="apple-btn-primary"
            >
              {t(
                "home.btnCategorias"
              )}

              <ArrowRight
                size={17}
              />
            </Link>

            <Link
              to="/catalogo"
              className="apple-btn-secondary"
            >
              {t(
                "home.btnCatalogo"
              )}
            </Link>
          </div>

          <div className="home-hero-trust home-hero-animated home-delay-five">
            <span>
              <CheckCircle2
                size={16}
              />

              Consulta clara
            </span>

            <span>
              <ShieldCheck
                size={16}
              />

              Uso responsable
            </span>

            <span>
              <Leaf
                size={16}
              />

              Enfoque medicinal
            </span>
          </div>
        </div>


          <span />
      </section>

      {/* =================================================
          ESTADÍSTICAS
      ================================================= */}
      {/* =================================================

      <section className="home-stats-section">
        <div className="home-stats-grid">
          {estadisticas.map(
            (item) => {
              const Icono =
                item.icono;

              return (
                <article
                  key={
                    item.etiqueta
                  }
                  className="home-stat-card"
                >
                  <div className="home-stat-icon">
                    <Icono
                      size={20}
                    />
                  </div>

                  <div>
                    <strong>
                      {item.valor}
                    </strong>

                    <span>
                      {
                        item.etiqueta
                      }
                    </span>
                  </div>
                </article>
              );
            }
          )}
        </div>
      </section>

      {
          SECCIÓN TIPO BENTO
      ================================================= */}

      <section className="home-bento-section">
        <div className="apple-container">
          <div className="home-section-heading home-section-heading--left">
            <span className="apple-section-badge">
              {t(
                "home.infoBadge"
              )}
            </span>

            <h2>
              {t(
                "home.infoTitle"
              )}
            </h2>

            <p>
              {t(
                "home.infoText"
              )}
            </p>
          </div>

          <div className="home-bento-grid">
            {caracteristicas.map(
              (
                item,
                index
              ) => {
                const Icono =
                  item.icono;

                return (
                  <article
                    key={
                      item.titulo
                    }
                    className={
                      `home-bento-card ${item.clase}`
                    }
                  >
                    <div className="home-bento-number">
                      0
                      {index + 1}
                    </div>

                    <div className="home-bento-icon">
                      <Icono
                        size={26}
                      />
                    </div>

                    <div className="home-bento-copy">
                      <h3>
                        {
                          item.titulo
                        }
                      </h3>

                      <p>
                        {
                          item.texto
                        }
                      </p>
                    </div>

                    {index ===
                      0 && (
                      <div
                        className="home-bento-orbit"
                        aria-hidden="true"
                      >
                        <Leaf
                          size={42}
                        />
                      </div>
                    )}
                  </article>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* =================================================
          PRIMER ANUNCIO
      ================================================= */}

      <AdBanner className="home-ad-banner" /><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5723112193325409"
     crossorigin="anonymous"></script>

      {/* =================================================
          PLANTAS DESTACADAS
      ================================================= */}

      <section className="home-featured-section">
        <div className="apple-container">
          <div className="home-section-heading">
            <span className="apple-section-badge">
              {t(
                "home.destacadasBadge"
              )}
            </span>

            <h2>
              {t(
                "home.destacadasTitle"
              )}
            </h2>

            <p>
              {t(
                "home.destacadasText"
              )}
            </p>
          </div>

          <div className="home-featured-grid">
            {destacadas.map(
              (
                planta,
                index
              ) => (
                <article
                  key={
                    planta.id
                  }
                  className={
                    `home-featured-card ${
                      index === 0
                        ? "home-featured-card--principal"
                        : ""
                    }`
                  }
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    navigate(
                      `/planta/${planta.id}`
                    )
                  }
                  onKeyDown={(
                    event
                  ) =>
                    navegarConTeclado(
                      event,
                      `/planta/${planta.id}`
                    )
                  }
                >
                  <img
                    src={
                      planta.imagen
                    }
                    alt={
                      planta.nombre
                    }
                    loading="lazy"
                  />

                  <div className="home-featured-overlay" />

                  <div className="home-featured-top">
                    <span>
                      {
                        planta.categoria
                      }
                    </span>

                    <ArrowRight
                      size={20}
                    />
                  </div>

                  <div className="home-featured-content">
                    <small>
                      {
                        planta.cientifico
                      }
                    </small>

                    <h3>
                      {
                        planta.nombre
                      }
                    </h3>

                    <p>
                      {planta.uso}
                    </p>

                    <div className="home-featured-meta">
                      <Leaf
                        size={15}
                      />

                      {planta.dato}
                    </div>
                  </div>
                </article>
              )
            )}
          </div>

          <div className="home-section-action">
            <Link
              to="/catalogo"
              className="home-link-button"
            >
              Ver catálogo completo

              <ArrowRight
                size={17}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================
          CATEGORÍAS
      ================================================= */}

      <section className="home-categories-section">
        <div className="apple-container">
          <div className="home-section-heading home-section-heading--left">
            <span className="apple-section-badge">
              {t(
                "home.categoriasBadge"
              )}
            </span>

            <h2>
              {t(
                "home.categoriasTitle"
              )}
            </h2>

            <p>
              {t(
                "home.categoriasText"
              )}
            </p>
          </div>

          <div className="home-category-grid home-category-grid--modern">
            {categorias.map(
              (
                categoria
              ) => (
                <article
                  key={
                    categoria.nombre
                  }
                  className={
                    `home-category-card ${categoria.clase}`
                  }
                  role="button"
                  tabIndex={0}
                  style={{
                    backgroundImage:
                      `url(${categoria.imagen})`,
                  }}
                  onClick={() =>
                    navigate(
                      categoria.ruta
                    )
                  }
                  onKeyDown={(
                    event
                  ) =>
                    navegarConTeclado(
                      event,
                      categoria.ruta
                    )
                  }
                >
                  <div className="home-category-overlay" />

                  <div className="home-category-top">
                    <span>
                      {
                        categoria.cantidad
                      }
                    </span>

                    <ArrowRight
                      size={20}
                    />
                  </div>

                  <div className="home-category-content">
                    <h3>
                      {
                        categoria.nombre
                      }
                    </h3>

                    <p>
                      {
                        categoria.texto
                      }
                    </p>

                    <span className="home-category-link">
                      Explorar categoría
                    </span>
                  </div>
                </article>
              )
            )}
          </div>
        </div>
      </section>

      {/* =================================================
          SEGUNDO ANUNCIO
      ================================================= */}

      <AdBanner className="home-ad-banner" />

      {/* =================================================
          APLICACIÓN MÓVIL
      ================================================= */}

      <section className="home-mobile-section">
        <div className="home-mobile-glow home-mobile-glow--one" />

        <div className="home-mobile-glow home-mobile-glow--two" />

        <div className="apple-container home-mobile-layout">
          <div className="home-mobile-copy">
            <span className="home-dark-badge">
              <Camera
                size={15}
              />

              Experiencia móvil
            </span>

            <h2>
              Identifica plantas
              desde tu cámara
            </h2>

            <p>
              El escaneo estará
              disponible en la
              aplicación móvil de
              Yolia, con
              reconocimiento en tiempo
              real y acceso al
              historial de
              identificaciones.
            </p>

            <div className="home-mobile-benefits">
              <span>
                <ScanLine
                  size={18}
                />

                Reconocimiento en
                tiempo real
              </span>

              <span>
                <Bot
                  size={18}
                />

                Resultados
                inteligentes
              </span>

              <span>
                <ShieldCheck
                  size={18}
                />

                Consulta responsable
              </span>
            </div>

            <div className="apple-buttons home-mobile-actions">
              <Link
                to="/guia-escaneo"
                className="apple-btn-primary"
              >
                {t(
                  "home.responsableBtn"
                )}

                <ArrowRight
                  size={17}
                />
              </Link>

              <Link
                to="/premium"
                className="apple-btn-secondary"
              >
                Conocer Premium
              </Link>
            </div>
          </div>

          {/* MOCKUP DEL TELÉFONO */}

          <div
            className="home-phone-scene"
            aria-hidden="true"
          >
            <div className="home-phone-card home-phone-card--top">
              <Leaf
                size={18}
              />

              Planta detectada
            </div>

            <div className="home-phone">
              <div className="home-phone-notch" />

              <div className="home-phone-screen">
                <div className="home-phone-camera">
                  <img
                    src={
                      destacada3
                    }
                    alt=""
                  />

                  <div className="home-scan-frame">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="home-scan-line" />
                </div>

                <div className="home-phone-result">
                  <small>
                    Resultado
                  </small>

                  <strong>
                    Sábila
                  </strong>

                  <span>
                    Aloe vera ·
                    96% coincidencia
                  </span>
                </div>
              </div>
            </div>

            <div className="home-phone-card home-phone-card--bottom">
              <BadgeCheck
                size={18}
              />

              Resultado guardado
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          PREMIUM
      ================================================= */}

      <section className="home-premium-section">
        <div className="apple-container">
          <div className="home-premium-card">
            <div className="home-premium-decoration home-premium-decoration--one" />

            <div className="home-premium-decoration home-premium-decoration--two" />

            <div className="home-premium-icon">
              <Crown
                size={28}
              />
            </div>

            <div className="home-premium-copy">
              <span>
                Yolia Premium
              </span>

              <h2>
                Más funciones,
                menos límites y una
                experiencia sin
                anuncios
              </h2>

              <p>
                Accede a beneficios
                exclusivos en web y
                móvil por
                <strong>
                  {" "}
                  $79 MXN al mes
                </strong>
                .
              </p>
            </div>

            <div className="home-premium-benefits">
              <span>
                <CheckCircle2
                  size={16}
                />

                Sin anuncios
              </span>

              <span>
                <CheckCircle2
                  size={16}
                />

                Escaneos ilimitados
              </span>

              <span>
                <CheckCircle2
                  size={16}
                />

                Funciones
                inteligentes
              </span>
            </div>

            <Link
              to="/premium"
              className="home-premium-button"
            >
              Ver Premium

              <ArrowRight
                size={17}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================
          CTA FINAL
      ================================================= */}

      <section className="home-final-cta">
        <div className="home-final-cta-pattern" />

        <div className="home-final-cta-content">
          <span className="home-dark-badge">
            <Sparkles
              size={15}
            />

            Empieza ahora
          </span>

          <h2>
            Descubre el mundo de
            las plantas medicinales
            con Yolia
          </h2>

          <p>
            Explora el catálogo,
            consulta categorías y
            encuentra información
            clara y organizada desde
            un solo lugar.
          </p>

          <div className="apple-buttons">
            <Link
              to="/catalogo"
              className="apple-btn-primary"
            >
              Explorar catálogo

              <ArrowRight
                size={17}
              />
            </Link>

            <Link
              to="/sobre"
              className="apple-btn-secondary"
            >
              Conocer Yolia
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}