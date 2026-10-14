import { Link } from "react-router-dom";
import logoBlanco from "../assets/YOLIA-W.png";
import "../styles/footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Marca */}

        <div className="footer-brand">

          <img
            src={logoBlanco}
            alt="YOLIA"
            className="footer-logo"
          />

          <p>
            YOLIA es una plataforma que facilita la consulta de plantas
            medicinales mediante información respaldada por fuentes confiables
            e inteligencia artificial para apoyar su identificación.
          </p>

        </div>

        {/* Links */}

        <div className="footer-links">

          <div>
            <h3>Navegación</h3>

            <Link to="/">Inicio</Link>
            <Link to="/catalogo">Catálogo</Link>
            <Link to="/categorias">Categorías</Link>
            <Link to="/escaneo">Escaneo IA</Link>
          </div>

          <div>
            <h3>Información</h3>

            <Link to="/sobre">Sobre YOLIA</Link>
            <Link to="/consejos">Consejos</Link>
            <Link to="/premium">Premium</Link>
            <Link to="/contacto">Contacto</Link>
          </div>

          <div>
            <h3>Cuenta</h3>

            <Link to="/login">Iniciar sesión</Link>
            <Link to="/register">Crear cuenta</Link>
            <Link to="/perfil">Mi perfil</Link>
            <Link to="/favoritos">Favoritos</Link>
          </div>

          <div>
            <h3>Legal</h3>

            <Link to="/privacidad">
              Aviso de privacidad
            </Link>

            <Link to="/terminos">
              Términos y condiciones
            </Link>

            <Link to="/cookies">
              Política de cookies
            </Link>

            <Link to="/aviso-medico">
              Aviso médico
            </Link>

            <Link to="/preguntas-frecuentes">
              Preguntas frecuentes
            </Link>

            <Link to="/reembolsos">
              Reembolsos
            </Link>

          </div>

        </div>

      </div>

      <div className="footer-bottom">

        <div className="footer-bottom-content">

          <p>
            © 2026 YOLIA. Todos los derechos reservados. Desarrollado por {"Acércate Más Corp. "}
          </p>

          <small className="footer-disclaimer">
            La información publicada en YOLIA tiene fines educativos e
            informativos. No sustituye el diagnóstico, tratamiento o consejo
            de un profesional de la salud.
          </small>

        </div>

      </div>

    </footer>
  );
}