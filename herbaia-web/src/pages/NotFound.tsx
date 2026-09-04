// src/pages/NotFound.tsx

import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home, Leaf } from "lucide-react";
import "../styles/notfound.css";
import logoYolia from "../assets/logo-yolia.png";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <main className="notfound-page">

      <div className="floating leaf1"></div>
      <div className="floating leaf2"></div>
      <div className="floating leaf3"></div>

      <section className="notfound-card">

        <img
          src={logoYolia}
          alt="Yolia"
          className="notfound-logo"
        />

        <div className="notfound-icon">
          <Leaf size={42} />
        </div>

        <h1 className="notfound-code">
          404
        </h1>

        <h2 className="notfound-title">
          Página no encontrada
        </h2>

        <p className="notfound-text">
          Parece que la página que buscas no existe,
          fue movida o la dirección es incorrecta.
        </p>

        <div className="notfound-buttons">

          <button
            className="btn-home"
            onClick={() => navigate("/")}
          >
            <Home size={18} />
            Volver al inicio
          </button>

          <button
            className="btn-back"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={18} />
            Regresar
          </button>

        </div>

      </section>

    </main>
  );
}