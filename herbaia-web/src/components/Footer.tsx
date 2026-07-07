import { Link } from "react-router-dom";
import "../styles/footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2>🌿 HerbaIA</h2>
          <p>
            Un proyecto web orientado a la consulta de plantas medicinales en un
            entorno visual, moderno y accesible.
          </p>
        </div>

        <div className="footer-links">
          <div>
            <h3>Navegación</h3>
            <Link to="/">Inicio</Link>
            <Link to="/catalogo">Catálogo</Link>
            <Link to="/categorias">Categorías</Link>
          </div>

          <div>
            <h3>Información</h3>
            <Link to="/sobre">Sobre HerbaIA</Link>
            <Link to="/consejos">Consejos</Link>
            <Link to="/escaneo">Escaneo</Link>
          </div>

          <div>
            <h3>Cuenta</h3>
            <Link to="/perfil">Perfil</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 HerbaIA. Proyecto académico y de consulta herbal.</p>
      </div>
    </footer>
  );
}