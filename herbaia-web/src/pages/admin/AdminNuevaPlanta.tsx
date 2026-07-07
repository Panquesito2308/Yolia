import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Save } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";
import { obtenerToken } from "../../utils/auth";

type Categoria = {
  id_categoria: number;
  nombre: string;
};

type Sintoma = {
  id_sintoma: number;
  nombre: string;
  descripcion: string | null;
};

export default function AdminNuevaPlanta() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [sintomas, setSintomas] = useState<Sintoma[]>([]);
  const [sintomasSeleccionados, setSintomasSeleccionados] = useState<number[]>([]);

  const [loading, setLoading] = useState(false);
  const [imagen, setImagen] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [form, setForm] = useState({
    nombre_comun: "",
    nombre_cientifico: "",
    familia_botanica: "",
    descripcion: "",
    id_categoria: "",
    habitat: "",
    distribucion_geografica: "",
    indicaciones: "",
    beneficios: "",
    parte_utilizada: "",
    preparacion: "",
    administracion: "",
    dosis: "",
    contraindicaciones: "",
    efectos_secundarios: "",
    interacciones: "",
    embarazo_lactancia: "consultar_medico",
    nivel_evidencia: "tradicional",
    presentaciones: "",
  });

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resCategorias, resSintomas] = await Promise.all([
          fetch("http://localhost:3000/api/categorias"),
          fetch("http://localhost:3000/api/sintomas"),
        ]);

        const dataCategorias = await resCategorias.json();
        const dataSintomas = await resSintomas.json();

        setCategorias(dataCategorias);
        setSintomas(dataSintomas);
      } catch (error) {
        console.error("Error al cargar datos:", error);
      }
    };

    cargarDatos();
  }, []);

  const cambiarValor = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const toggleSintoma = (id_sintoma: number) => {
    if (sintomasSeleccionados.includes(id_sintoma)) {
      setSintomasSeleccionados(
        sintomasSeleccionados.filter((id) => id !== id_sintoma)
      );
    } else {
      setSintomasSeleccionados([...sintomasSeleccionados, id_sintoma]);
    }
  };

  const seleccionarImagen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    const permitidos = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

    if (!permitidos.includes(archivo.type)) {
      Swal.fire({
        title: "Formato no permitido",
        text: "Solo puedes subir imágenes JPG, PNG o WEBP.",
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });
      return;
    }

    if (archivo.size > 3 * 1024 * 1024) {
      Swal.fire({
        title: "Imagen muy pesada",
        text: "La imagen no debe superar los 3MB.",
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });
      return;
    }

    setImagen(archivo);
    setPreview(URL.createObjectURL(archivo));
  };

  const guardarPlanta = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      formData.append("sintomas", JSON.stringify(sintomasSeleccionados));

      if (imagen) {
        formData.append("imagen_principal", imagen);
      }

      const respuesta = await fetch("http://localhost:3000/api/admin/plantas", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(data.mensaje || "No se pudo crear la planta");
      }

      await Swal.fire({
        title: "Planta creada",
        text: "La planta se guardó como borrador.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });

      navigate("/admin/plantas");
    } catch (error: any) {
      await Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo crear la planta",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Gestión de plantas</span>
          <h1>Registrar planta medicinal</h1>
          <p>
            Captura información completa para revisión científica y futuras
            recomendaciones inteligentes.
          </p>
        </div>

        <button
          type="button"
          className="admin-secondary-btn"
          onClick={() => navigate("/admin/plantas")}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </section>

      <form className="admin-form" onSubmit={guardarPlanta}>
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Información básica</h2>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Nombre común</label>
              <input
                type="text"
                name="nombre_comun"
                value={form.nombre_comun}
                onChange={cambiarValor}
                required
              />
            </div>

            <div className="admin-field">
              <label>Nombre científico</label>
              <input
                type="text"
                name="nombre_cientifico"
                value={form.nombre_cientifico}
                onChange={cambiarValor}
                required
              />
            </div>

            <div className="admin-field">
              <label>Familia botánica</label>
              <input
                type="text"
                name="familia_botanica"
                value={form.familia_botanica}
                onChange={cambiarValor}
              />
            </div>

            <div className="admin-field">
              <label>Categoría</label>
              <select
                name="id_categoria"
                value={form.id_categoria}
                onChange={cambiarValor}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-field">
            <label>Descripción general</label>
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={cambiarValor}
              rows={4}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Hábitat</label>
              <textarea
                name="habitat"
                value={form.habitat}
                onChange={cambiarValor}
                rows={4}
              />
            </div>

            <div className="admin-field">
              <label>Distribución geográfica</label>
              <textarea
                name="distribucion_geografica"
                value={form.distribucion_geografica}
                onChange={cambiarValor}
                rows={4}
              />
            </div>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Uso medicinal</h2>

          <div className="admin-field">
            <label>Indicaciones / uso tradicional</label>
            <textarea
              name="indicaciones"
              value={form.indicaciones}
              onChange={cambiarValor}
              rows={4}
            />
          </div>

          <div className="admin-field">
            <label>Beneficios</label>
            <textarea
              name="beneficios"
              value={form.beneficios}
              onChange={cambiarValor}
              rows={4}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Parte utilizada</label>
              <input
                type="text"
                name="parte_utilizada"
                value={form.parte_utilizada}
                onChange={cambiarValor}
                placeholder="Hojas, raíz, flores..."
              />
            </div>

            <div className="admin-field">
              <label>Presentaciones</label>
              <input
                type="text"
                name="presentaciones"
                value={form.presentaciones}
                onChange={cambiarValor}
                placeholder="Infusión, cápsulas, pomada..."
              />
            </div>
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Preparación</label>
              <textarea
                name="preparacion"
                value={form.preparacion}
                onChange={cambiarValor}
                rows={4}
              />
            </div>

            <div className="admin-field">
              <label>Administración</label>
              <textarea
                name="administracion"
                value={form.administracion}
                onChange={cambiarValor}
                rows={4}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Dosis</label>
            <textarea
              name="dosis"
              value={form.dosis}
              onChange={cambiarValor}
              rows={3}
            />
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Seguridad</h2>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Contraindicaciones</label>
              <textarea
                name="contraindicaciones"
                value={form.contraindicaciones}
                onChange={cambiarValor}
                rows={4}
              />
            </div>

            <div className="admin-field">
              <label>Efectos secundarios</label>
              <textarea
                name="efectos_secundarios"
                value={form.efectos_secundarios}
                onChange={cambiarValor}
                rows={4}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Interacciones con medicamentos</label>
            <textarea
              name="interacciones"
              value={form.interacciones}
              onChange={cambiarValor}
              rows={3}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Embarazo / lactancia</label>
              <select
                name="embarazo_lactancia"
                value={form.embarazo_lactancia}
                onChange={cambiarValor}
              >
                <option value="permitido">Permitido</option>
                <option value="precaucion">Precaución</option>
                <option value="no_recomendado">No recomendado</option>
                <option value="consultar_medico">Consultar médico</option>
              </select>
            </div>

            <div className="admin-field">
              <label>Nivel de evidencia</label>
              <select
                name="nivel_evidencia"
                value={form.nivel_evidencia}
                onChange={cambiarValor}
              >
                <option value="tradicional">Tradicional</option>
                <option value="preliminar">Preliminar</option>
                <option value="moderada">Moderada</option>
                <option value="solida">Sólida</option>
              </select>
            </div>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Síntomas relacionados</h2>

          <div className="admin-symptoms-grid">
            {sintomas.map((sintoma) => (
              <button
                type="button"
                key={sintoma.id_sintoma}
                className={`admin-symptom-chip ${
                  sintomasSeleccionados.includes(sintoma.id_sintoma)
                    ? "selected"
                    : ""
                }`}
                onClick={() => toggleSintoma(sintoma.id_sintoma)}
              >
                {sintoma.nombre}
              </button>
            ))}
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Imagen principal</h2>

          <div className="admin-upload-card">
            <div>
              <label className="admin-upload-label">Imagen de la planta</label>
              <p>Sube una imagen clara. Formatos: JPG, PNG o WEBP.</p>

              <input
                id="imagenPlanta"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={seleccionarImagen}
                hidden
              />

              <label htmlFor="imagenPlanta" className="admin-secondary-btn">
                Elegir imagen
              </label>
            </div>

            <div className="admin-preview">
              {preview ? (
                <img src={preview} alt="Vista previa" />
              ) : (
                <span>Sin imagen</span>
              )}
            </div>
          </div>
        </section>

        <div className="admin-form-actions">
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={() => navigate("/admin/plantas")}
          >
            Cancelar
          </button>

          <button type="submit" className="admin-primary-btn" disabled={loading}>
            <Save size={18} />
            {loading ? "Guardando..." : "Guardar borrador"}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}