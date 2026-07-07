import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Building2,
  Mail,
  Phone,
  Users,
  Plus,
  Pencil,
} from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { obtenerToken } from "../../utils/auth";
import "../../styles/admin.css";

type Centro = {
  id_centro: number;
  nombre: string;
  institucion: string;
  correo_contacto: string;
  telefono: string;
  activo: number;
  investigadores: number;
};

export default function AdminCentros() {
  const token = obtenerToken();

  const [centros, setCentros] = useState<Centro[]>([]);
  const [loading, setLoading] = useState(true);

  const cargarCentros = async () => {
    try {
      const res = await fetch(
        "http://localhost:3000/api/admin/centros",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.mensaje || "No se pudieron cargar los centros"
        );
      }

      setCentros(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCentros();
  }, []);

  const nuevoCentro = async () => {
    const { value: formValues } = await Swal.fire({
      title: "Nuevo centro",
      html: `
        <input id="nombre" class="swal2-input" placeholder="Nombre">
        <input id="institucion" class="swal2-input" placeholder="Institución">
        <input id="correo" class="swal2-input" placeholder="Correo">
        <input id="telefono" class="swal2-input" placeholder="Teléfono">
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Guardar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#4c5f4e",
      cancelButtonColor: "#c6c0b3",

      preConfirm: () => {
        const nombre = (
          document.getElementById("nombre") as HTMLInputElement
        ).value.trim();

        const institucion = (
          document.getElementById("institucion") as HTMLInputElement
        ).value.trim();

        const correo_contacto = (
          document.getElementById("correo") as HTMLInputElement
        ).value.trim();

        const telefono = (
          document.getElementById("telefono") as HTMLInputElement
        ).value.trim();

        if (
          !nombre ||
          !institucion ||
          !correo_contacto ||
          !telefono
        ) {
          Swal.showValidationMessage(
            "Todos los campos son obligatorios"
          );
          return false;
        }

        return {
          nombre,
          institucion,
          correo_contacto,
          telefono,
        };
      },
    });

    if (!formValues) return;

    try {
      const res = await fetch(
        "http://localhost:3000/api/admin/centros",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formValues),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.mensaje || "No se pudo crear el centro"
        );
      }

      await cargarCentros();

      Swal.fire({
        icon: "success",
        title: "Centro creado",
        timer: 1300,
        showConfirmButton: false,
      });
    } catch (error: any) {
      Swal.fire({
        title: "Ocurrió un problema",
        text: error.message || "No se pudo crear el centro",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">
            Centros científicos
          </span>

          <h1>Centros de investigación</h1>

          <p>
            Gestiona las instituciones encargadas de validar
            la información científica.
          </p>
        </div>

        <button
          className="admin-primary-btn"
          onClick={nuevoCentro}
        >
          <Plus size={18} />
          Nuevo centro
        </button>
      </section>

      <section className="admin-dashboard-card">
        {loading ? (
          <p className="admin-muted">
            Cargando centros...
          </p>
        ) : centros.length === 0 ? (
          <p className="admin-muted">
            No hay centros registrados.
          </p>
        ) : (
          <div className="admin-centros-grid">
            {centros.map((centro) => (
              <article
                key={centro.id_centro}
                className="admin-centro-card"
              >
                <div className="admin-centro-icon">
                  <Building2 size={28} />
                </div>

                <h3>{centro.nombre}</h3>

                <span className="admin-centro-inst">
                  {centro.institucion}
                </span>

                <div className="admin-centro-info">
                  <p>
                    <Mail size={15} />
                    {centro.correo_contacto}
                  </p>

                  <p>
                    <Phone size={15} />
                    {centro.telefono}
                  </p>

                  <p>
                    <Users size={15} />
                    {centro.investigadores} investigadores
                  </p>
                </div>

                <div className="admin-centro-footer">
                  <span
                    className={
                      centro.activo
                        ? "admin-status aprobada"
                        : "admin-status rechazada"
                    }
                  >
                    {centro.activo
                      ? "Activo"
                      : "Inactivo"}
                  </span>

                  <button className="admin-icon-btn">
                    <Pencil size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}