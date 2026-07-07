import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import heroPlantas from "../assets/plantas/hero-plantas.jpg";
import destacada1 from "../assets/plantas/manzanilla.jpg";
import destacada2 from "../assets/plantas/hierbabuena.jpg";
import destacada3 from "../assets/plantas/sabila.jpg";
import "../styles/home.css";
import catDigestivas from "../assets/categorias/digestivas.png";
import catCalmantes from "../assets/categorias/calmantes.png";
import catCicatrizantes from "../assets/categorias/cicatrizantes.png";

const caracteristicas = [
  {
    titulo: "Información botánica básica",
    texto:
      "Consulta nombre común, nombre científico y categorías medicinales para cada planta registrada.",
    icono: "🌿",
  },
  {
    titulo: "Preparación y forma de uso",
    texto:
      "Revisa cómo se utiliza tradicionalmente cada planta y qué parte suele aprovecharse.",
    icono: "🍵",
  },
  {
    titulo: "Advertencias y consulta responsable",
    texto:
      "Visualiza precauciones importantes para que la información se use con mayor cuidado.",
    icono: "⚠️",
  },
];

const destacadas = [
  {
    id: 1,
    nombre: "Manzanilla",
    cientifico: "Matricaria chamomilla",
    dato: "Parte utilizada: flores",
    uso: "Uso tradicional: infusión calmante y digestiva",
    imagen: destacada1,
  },
  {
    id: 2,
    nombre: "Hierbabuena",
    cientifico: "Mentha × piperita",
    dato: "Parte utilizada: hojas",
    uso: "Uso tradicional: apoyo en malestares estomacales",
    imagen: destacada2,
  },
  {
    id: 3,
    nombre: "Sábila",
    cientifico: "Aloe vera",
    dato: "Parte utilizada: gel de la hoja",
    uso: "Uso tradicional: cuidado externo de la piel",
    imagen: destacada3,
  },
];

const categorias = [
  {
    nombre: "Digestivas",
    texto: "Plantas asociadas tradicionalmente con bienestar estomacal.",
    imagen: catDigestivas,
    ruta: "/catalogo?categoria=Digestiva",
  },
  {
    nombre: "Calmantes",
    texto: "Opciones herbales relacionadas con descanso y relajación.",
    imagen: catCalmantes,
    ruta: "/catalogo?categoria=Calmante",
  },
  {
    nombre: "Cicatrizantes",
    texto: "Plantas usadas tradicionalmente en el cuidado externo.",
    imagen: catCicatrizantes,
    ruta: "/catalogo?categoria=Cicatrizante",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <main>
      <section
        className="apple-hero"
        style={{ backgroundImage: `url(${heroPlantas})` }}
      >
        <div className="apple-hero-overlay" />

        <div className="apple-hero-content">
          <span className="apple-badge">{t("home.badge")}</span>
          <h1 className="apple-title">{t("home.title")}</h1>
          <p className="apple-subtitle">{t("home.subtitle")}</p>

          <div className="apple-buttons">
            <Link to="/categorias" className="apple-btn-primary">
              {t("home.btnCategorias")}
            </Link>
            <Link to="/catalogo" className="apple-btn-secondary">
              {t("home.btnCatalogo")}
            </Link>
          </div>
        </div>
      </section>

      <section className="apple-info-section">
        <div className="apple-container">
          <div className="apple-intro">
            <span className="apple-section-badge">{t("home.infoBadge")}</span>
            <h2 className="apple-section-title">{t("home.infoTitle")}</h2>
            <p className="apple-section-text">{t("home.infoText")}</p>
          </div>

          <div className="home-features-grid">
            {caracteristicas.map((item) => (
              <article key={item.titulo} className="home-feature-card">
                <div className="home-feature-icon">{item.icono}</div>
                <h3>{item.titulo}</h3>
                <p>{item.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-real-section">
        <div className="apple-container">
          <div className="apple-intro">
            <span className="apple-section-badge">
              {t("home.destacadasBadge")}
            </span>
            <h2 className="apple-section-title">{t("home.destacadasTitle")}</h2>
            <p className="apple-section-text">{t("home.destacadasText")}</p>
          </div>

          <div className="home-real-grid">
            {destacadas.map((planta) => (
              <article
                key={planta.nombre}
                className="home-real-card"
                onClick={() => navigate(`/planta/${planta.id}`)}
                style={{ cursor: "pointer" }}
              >
                <div className="home-real-image-wrap">
                  <img src={planta.imagen} alt={planta.nombre} />
                </div>

                <div className="home-real-body">
                  <h3>{planta.nombre}</h3>
                  <p className="home-real-scientific">{planta.cientifico}</p>
                  <p>{planta.dato}</p>
                  <p>{planta.uso}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="apple-large-section">
        <div className="apple-container">
          <div className="apple-intro">
            <span className="apple-section-badge">
              {t("home.categoriasBadge")}
            </span>
            <h2 className="apple-section-title">{t("home.categoriasTitle")}</h2>
            <p className="apple-section-text">{t("home.categoriasText")}</p>
          </div>

          <div className="home-category-grid">
            {categorias.map((categoria) => (
              <div
                key={categoria.nombre}
                className="home-category-card"
                style={{
                  backgroundImage: `url(${categoria.imagen})`,
                  cursor: "pointer",
                }}
                onClick={() => navigate(categoria.ruta)}
              >
                <div className="home-category-overlay" />
                <div className="home-category-content">
                  <h3>{categoria.nombre}</h3>
                  <p>{categoria.texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="home-warning-section">
        <div className="apple-container">
          <div className="home-warning-box">
            <h2>{t("home.mobileOnlyTitle")}</h2>
            <p>{t("home.mobileOnlyText")}</p>

            <div className="apple-buttons" style={{ marginTop: "20px" }}>
              <Link to="/guia" className="apple-btn-green">
                {t("home.responsableBtn")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta-section">
        <div className="home-cta-box">
          <span className="apple-section-badge">{t("home.ctaBadge")}</span>
          <h2 className="apple-section-title">{t("home.ctaTitle")}</h2>
          <p className="apple-section-text">{t("home.ctaText")}</p>

          <div className="apple-buttons">
            <Link to="/sobre" className="apple-btn-primary">
              {t("home.ctaSobre")}
            </Link>
            <Link to="/consejos" className="apple-btn-green">
              {t("home.ctaConsejos")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}