import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/categorias.css";

type Categoria = {
  id_categoria: number;
  nombre: string;
  descripcion: string | null;
};

const imagenesCategorias: Record<string, string> = {
  Digestiva: "/categorias/digestivas.png",
  Calmante: "/categorias/calmantes.png",
  Cicatrizante: "/categorias/cicatrizantes.png",
  Respiratoria: "/categorias/respiratorias.png",
  Antiinflamatoria: "/categorias/antiinflamatorias.png",
};  
export default function Categorias() {
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarCategorias = async () => {
      try {
        setLoading(true);
        setError("");

        const respuesta = await fetch("http://localhost:3000/api/categorias");

        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar las categorías");
        }

        const data: Categoria[] = await respuesta.json();
        setCategorias(data);
      } catch (err) {
        console.error("Error al cargar categorías:", err);
        setError("No se pudieron cargar las categorías.");
      } finally {
        setLoading(false);
      }
    };

    cargarCategorias();
  }, []);

  const obtenerImagenCategoria = (nombre: string) => {
    return (
      imagenesCategorias[nombre] ||
      "https://via.placeholder.com/800x500?text=Categoria"
    );
  };

  return (
    <main className="categorias-page">
      <section className="categorias-hero">
        <div className="categorias-container">
          <span className="categorias-badge">Explora por grupos</span>
          <h1 className="categorias-title">Categorías de plantas medicinales</h1>
          <p className="categorias-text">
            Aquí puedes recorrer el contenido de una forma más visual. Cada
            categoría te lleva al catálogo ya filtrado para que la búsqueda sea
            más clara y rápida.
          </p>
        </div>
      </section>

      <section className="categorias-section">
        <div className="categorias-container">
          {loading ? (
            <div className="favoritos-empty">
              <h3>Cargando categorías...</h3>
              <p>Espera un momento mientras consultamos la base de datos.</p>
            </div>
          ) : error ? (
            <div className="favoritos-empty">
              <h3 style={{ color: "#b02a2a" }}>Ocurrió un problema</h3>
              <p>{error}</p>
            </div>
          ) : (
            <div className="categorias-grid">
              {categorias.map((categoria) => (
                <article
                  key={categoria.id_categoria}
                  className="categoria-card"
                  onClick={() =>
                    navigate(`/catalogo?categoria=${encodeURIComponent(categoria.nombre)}`)
                  }
                >
                  <div className="categoria-image-wrap">
                    <img
                      src={obtenerImagenCategoria(categoria.nombre)}
                      alt={categoria.nombre}
                      className="categoria-image"
                    />
                    <div className="categoria-overlay" />
                  </div>

                  <div className="categoria-content">
                    <span className="categoria-mini-tag">Consulta visual</span>
                    <h2 className="categoria-name">{categoria.nombre}</h2>
                    <p className="categoria-description">
                      {categoria.descripcion || "Sin descripción disponible."}
                    </p>

                    <button
                      className="categoria-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          `/catalogo?categoria=${encodeURIComponent(categoria.nombre)}`
                        );
                      }}
                    >
                      Ver categoría
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="categorias-extra">
        <div className="categorias-container">
          <div className="categorias-info-box">
            <div>
              <span className="categorias-badge alt">Consulta organizada</span>
              <h2 className="categorias-subtitle">
                Una navegación más cómoda para encontrar contenido
              </h2>
              <p className="categorias-info-text">
                La vista por categorías ayuda a explorar la información sin que
                todo se sienta revuelto. Es una forma más natural de llegar a
                las plantas según su uso tradicional.
              </p>
            </div>

            <div className="categorias-points">
              <div className="categorias-point">✔ Filtrado directo al catálogo</div>
              <div className="categorias-point">✔ Acceso más visual</div>
              <div className="categorias-point">✔ Mejor organización del contenido</div>
              <div className="categorias-point">✔ Base para seguir creciendo</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}