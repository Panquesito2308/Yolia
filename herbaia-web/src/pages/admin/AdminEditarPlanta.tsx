import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Save,
  X,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

import { obtenerToken } from "../../utils/auth";
import { API_URL } from "../../config/api";

type Categoria = {
  id_categoria: number;
  nombre: string;
  descripcion?: string | null;
};

type Sintoma = {
  id_sintoma: number;
  nombre: string;
  descripcion: string | null;
  tipo?: string | null;
};

type CategoriaPlanta = {
  id_categoria: number;
  nombre?: string;
};

type SintomaPlanta = {
  id_sintoma: number;
  nombre?: string;
  observacion?: string | null;
};

type PlantaApi = {
  nombre_comun?: string | null;
  nombre_cientifico?: string | null;
  familia_botanica?: string | null;
  descripcion?: string | null;
  id_categoria?: number | string | null;
  categorias?: CategoriaPlanta[];
  categorias_ids?: Array<number | string>;
  habitat?: string | null;
  distribucion_geografica?: string | null;
  indicaciones?: string | null;
  beneficios?: string | null;
  parte_utilizada?: string | null;
  preparacion?: string | null;
  administracion?: string | null;
  dosis?: string | null;
  contraindicaciones?: string | null;
  efectos_secundarios?: string | null;
  interacciones?: string | null;
  embarazo_lactancia?: string | null;
  nivel_evidencia?: string | null;
  presentaciones?: string | null;
  imagen_principal?: string | null;
  sintomas?: SintomaPlanta[];
  mensaje?: string;
  message?: string;
};

type FormPlanta = {
  nombre_comun: string;
  nombre_cientifico: string;
  familia_botanica: string;
  descripcion: string;
  habitat: string;
  distribucion_geografica: string;
  indicaciones: string;
  beneficios: string;
  parte_utilizada: string;
  preparacion: string;
  administracion: string;
  dosis: string;
  contraindicaciones: string;
  efectos_secundarios: string;
  interacciones: string;
  embarazo_lactancia: string;
  nivel_evidencia: string;
  presentaciones: string;
};

type ErroresFormulario = Partial<Record<keyof FormPlanta, string>> & {
  categorias?: string;
  sintomas?: string;
  imagen?: string;
};

type RespuestaApi = {
  mensaje?: string;
  message?: string;
};

type CampoTextoConfig = {
  campo: keyof FormPlanta;
  etiqueta: string;
  minimo: number;
  maximo: number;
  obligatorio: boolean;
};

const formInicial: FormPlanta = {
  nombre_comun: "",
  nombre_cientifico: "",
  familia_botanica: "",
  descripcion: "",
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
};

const REGEX_NOMBRE =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñÇçÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖÜäëïöü\s.'()/-]+$/;

const REGEX_NOMBRE_CIENTIFICO =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñÇçÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖÜäëïöü\s.()/-]+$/;

const REGEX_TEXTO_GENERAL =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñÇçÀÈÌÒÙàèìòùÂÊÎÔÛâêîôûÄËÏÖÜäëïöü0-9\s.,;:()'"¿?¡!%/+°ºª#&\-–—]+$/;

const CAMPOS_TEXTO: CampoTextoConfig[] = [
  {
    campo: "descripcion",
    etiqueta: "La descripción general",
    minimo: 10,
    maximo: 2000,
    obligatorio: true,
  },
  {
    campo: "habitat",
    etiqueta: "El hábitat",
    minimo: 5,
    maximo: 1000,
    obligatorio: true,
  },
  {
    campo: "distribucion_geografica",
    etiqueta: "La distribución geográfica",
    minimo: 5,
    maximo: 1000,
    obligatorio: true,
  },
  {
    campo: "indicaciones",
    etiqueta: "Las indicaciones",
    minimo: 10,
    maximo: 2000,
    obligatorio: true,
  },
  {
    campo: "beneficios",
    etiqueta: "Los beneficios",
    minimo: 10,
    maximo: 2000,
    obligatorio: true,
  },
  {
    campo: "parte_utilizada",
    etiqueta: "La parte utilizada",
    minimo: 2,
    maximo: 250,
    obligatorio: true,
  },
  {
    campo: "preparacion",
    etiqueta: "La preparación",
    minimo: 5,
    maximo: 1500,
    obligatorio: true,
  },
  {
    campo: "administracion",
    etiqueta: "La administración",
    minimo: 5,
    maximo: 1500,
    obligatorio: true,
  },
  {
    campo: "dosis",
    etiqueta: "La dosis",
    minimo: 3,
    maximo: 500,
    obligatorio: true,
  },
  {
    campo: "contraindicaciones",
    etiqueta: "Las contraindicaciones",
    minimo: 5,
    maximo: 1500,
    obligatorio: true,
  },
  {
    campo: "efectos_secundarios",
    etiqueta: "Los efectos secundarios",
    minimo: 5,
    maximo: 1500,
    obligatorio: true,
  },
  {
    campo: "interacciones",
    etiqueta: "Las interacciones",
    minimo: 5,
    maximo: 1500,
    obligatorio: true,
  },
  {
    campo: "presentaciones",
    etiqueta: "Las presentaciones",
    minimo: 2,
    maximo: 300,
    obligatorio: true,
  },
];

const limpiarEspacios = (valor: string): string =>
  valor.replace(/\s+/g, " ").trim();

const contieneSoloNumeros = (valor: string): boolean =>
  /^\d+(?:[.,]\d+)?$/.test(valor.trim());

const tieneLetras = (valor: string): boolean =>
  /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(valor);

async function leerRespuesta<T>(respuesta: Response): Promise<T> {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
}

function obtenerMensajeApi(
  data: RespuestaApi,
  mensajePredeterminado: string
): string {
  return data.mensaje || data.message || mensajePredeterminado;
}

export default function AdminEditarPlanta() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const token = obtenerToken();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<
    number[]
  >([]);

  const [sintomas, setSintomas] = useState<Sintoma[]>([]);
  const [sintomasSeleccionados, setSintomasSeleccionados] = useState<number[]>(
    []
  );

  const [loading, setLoading] = useState(false);
  const [loadingInicial, setLoadingInicial] = useState(true);

  const [imagen, setImagen] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imagenActual, setImagenActual] = useState<string | null>(null);

  const [form, setForm] = useState<FormPlanta>(formInicial);
  const [errores, setErrores] = useState<ErroresFormulario>({});

  useEffect(() => {
    const cargarDatos = async () => {
      if (!token || !id) {
        navigate("/login");
        return;
      }

      try {
        setLoadingInicial(true);

        const [resCategorias, resSintomas, resPlanta] = await Promise.all([
          fetch(`${API_URL}/api/categorias`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_URL}/api/sintomas`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_URL}/api/admin/plantas/${id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        const dataCategorias = await leerRespuesta<
          Categoria[] | RespuestaApi
        >(resCategorias);

        const dataSintomas = await leerRespuesta<Sintoma[] | RespuestaApi>(
          resSintomas
        );

        const dataPlanta = await leerRespuesta<PlantaApi>(resPlanta);

        if (!resCategorias.ok) {
          throw new Error(
            obtenerMensajeApi(
              dataCategorias as RespuestaApi,
              "No se pudieron cargar las categorías"
            )
          );
        }

        if (!resSintomas.ok) {
          throw new Error(
            obtenerMensajeApi(
              dataSintomas as RespuestaApi,
              "No se pudieron cargar los síntomas"
            )
          );
        }

        if (!resPlanta.ok) {
          throw new Error(
            obtenerMensajeApi(dataPlanta, "No se pudo cargar la planta")
          );
        }

        setCategorias(
          Array.isArray(dataCategorias)
            ? (dataCategorias as Categoria[])
            : []
        );

        setSintomas(
          Array.isArray(dataSintomas) ? (dataSintomas as Sintoma[]) : []
        );

        setForm({
          nombre_comun: dataPlanta.nombre_comun || "",
          nombre_cientifico: dataPlanta.nombre_cientifico || "",
          familia_botanica: dataPlanta.familia_botanica || "",
          descripcion: dataPlanta.descripcion || "",
          habitat: dataPlanta.habitat || "",
          distribucion_geografica:
            dataPlanta.distribucion_geografica || "",
          indicaciones: dataPlanta.indicaciones || "",
          beneficios: dataPlanta.beneficios || "",
          parte_utilizada: dataPlanta.parte_utilizada || "",
          preparacion: dataPlanta.preparacion || "",
          administracion: dataPlanta.administracion || "",
          dosis: dataPlanta.dosis || "",
          contraindicaciones: dataPlanta.contraindicaciones || "",
          efectos_secundarios: dataPlanta.efectos_secundarios || "",
          interacciones: dataPlanta.interacciones || "",
          embarazo_lactancia:
            dataPlanta.embarazo_lactancia || "consultar_medico",
          nivel_evidencia: dataPlanta.nivel_evidencia || "tradicional",
          presentaciones: dataPlanta.presentaciones || "",
        });

        let categoriasActuales: number[] = [];

        if (
          Array.isArray(dataPlanta.categorias_ids) &&
          dataPlanta.categorias_ids.length > 0
        ) {
          categoriasActuales = dataPlanta.categorias_ids
            .map((categoriaId) => Number(categoriaId))
            .filter((categoriaId) => Number.isInteger(categoriaId));
        } else if (
          Array.isArray(dataPlanta.categorias) &&
          dataPlanta.categorias.length > 0
        ) {
          categoriasActuales = dataPlanta.categorias
            .map((categoria) => Number(categoria.id_categoria))
            .filter((categoriaId) => Number.isInteger(categoriaId));
        } else if (dataPlanta.id_categoria) {
          const categoriaPrincipal = Number(dataPlanta.id_categoria);

          if (Number.isInteger(categoriaPrincipal)) {
            categoriasActuales = [categoriaPrincipal];
          }
        }

        setCategoriasSeleccionadas([...new Set(categoriasActuales)]);

        const sintomasActuales = Array.isArray(dataPlanta.sintomas)
          ? dataPlanta.sintomas
              .map((sintoma) => Number(sintoma.id_sintoma))
              .filter((sintomaId) => Number.isInteger(sintomaId))
          : [];

        setSintomasSeleccionados([...new Set(sintomasActuales)]);
        setImagenActual(dataPlanta.imagen_principal || null);
      } catch (error: unknown) {
        const mensaje =
          error instanceof Error
            ? error.message
            : "No se pudo cargar la planta";

        await Swal.fire({
          title: "Ocurrió un problema",
          text: mensaje,
          icon: "error",
          confirmButtonColor: "#b85c50",
        });

        navigate("/admin/plantas");
      } finally {
        setLoadingInicial(false);
      }
    };

    void cargarDatos();
  }, [id, token, navigate]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const sintomasAgrupados = useMemo(() => {
    const grupos = sintomas.reduce<Record<string, Sintoma[]>>(
      (resultado, sintoma) => {
        const tipo = sintoma.tipo?.trim() || "Otros";

        if (!resultado[tipo]) {
          resultado[tipo] = [];
        }

        resultado[tipo].push(sintoma);

        return resultado;
      },
      {}
    );

    Object.values(grupos).forEach((grupo) => {
      grupo.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    });

    return grupos;
  }, [sintomas]);

  const validarCampo = (
    nombre: keyof FormPlanta,
    valorOriginal: string
  ): string => {
    const valor = limpiarEspacios(valorOriginal);

    if (nombre === "nombre_comun") {
      if (!valor) return "El nombre común es obligatorio.";
      if (valor.length < 2 || valor.length > 100) {
        return "Debe tener entre 2 y 100 caracteres.";
      }
      if (contieneSoloNumeros(valor)) {
        return "No puede contener solamente números.";
      }
      if (!tieneLetras(valor)) {
        return "Debe contener al menos una letra.";
      }
      if (!REGEX_NOMBRE.test(valor)) {
        return "Contiene caracteres no permitidos.";
      }
      return "";
    }

    if (nombre === "nombre_cientifico") {
      if (!valor) return "El nombre científico es obligatorio.";
      if (valor.length < 3 || valor.length > 150) {
        return "Debe tener entre 3 y 150 caracteres.";
      }
      if (contieneSoloNumeros(valor)) {
        return "No puede contener solamente números.";
      }
      if (!tieneLetras(valor)) {
        return "Debe contener al menos una letra.";
      }
      if (!REGEX_NOMBRE_CIENTIFICO.test(valor)) {
        return "Contiene caracteres no permitidos.";
      }
      return "";
    }

    if (nombre === "familia_botanica") {
      if (!valor) return "La familia botánica es obligatoria.";
      if (valor.length < 2 || valor.length > 100) {
        return "Debe tener entre 2 y 100 caracteres.";
      }
      if (contieneSoloNumeros(valor)) {
        return "No puede contener solamente números.";
      }
      if (!tieneLetras(valor)) {
        return "Debe contener al menos una letra.";
      }
      if (!REGEX_NOMBRE.test(valor)) {
        return "Contiene caracteres no permitidos.";
      }
      return "";
    }

    const configuracion = CAMPOS_TEXTO.find(
      (campo) => campo.campo === nombre
    );

    if (!configuracion) {
      return "";
    }

    if (configuracion.obligatorio && !valor) {
      return `${configuracion.etiqueta} es obligatoria.`;
    }

    if (!valor) {
      return "";
    }

    if (
      valor.length < configuracion.minimo ||
      valor.length > configuracion.maximo
    ) {
      return `Debe tener entre ${configuracion.minimo} y ${configuracion.maximo} caracteres.`;
    }

    if (contieneSoloNumeros(valor)) {
      return "No puede contener solamente números.";
    }

    if (!tieneLetras(valor)) {
      return "Debe contener al menos una letra.";
    }

    if (!REGEX_TEXTO_GENERAL.test(valor)) {
      return "Contiene caracteres no permitidos.";
    }

    return "";
  };

  const validarFormulario = (): ErroresFormulario => {
    const nuevosErrores: ErroresFormulario = {};

    (Object.keys(form) as Array<keyof FormPlanta>).forEach((campo) => {
      const mensaje = validarCampo(campo, form[campo]);

      if (mensaje) {
        nuevosErrores[campo] = mensaje;
      }
    });

    if (categoriasSeleccionadas.length === 0) {
      nuevosErrores.categorias = "Selecciona al menos una categoría.";
    }

    if (sintomasSeleccionados.length === 0) {
      nuevosErrores.sintomas = "Selecciona al menos un síntoma relacionado.";
    }

    return nuevosErrores;
  };

  const cambiarValor = (
    evento: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = evento.target;
    const nombreCampo = name as keyof FormPlanta;

    let nuevoValor = value;

    if (
      evento.target instanceof HTMLInputElement ||
      evento.target instanceof HTMLTextAreaElement
    ) {
      nuevoValor = value.replace(/^\s+/, "").replace(/\s{3,}/g, "  ");
    }

    setForm((formActual) => ({
      ...formActual,
      [nombreCampo]: nuevoValor,
    }));

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      [nombreCampo]: "",
    }));
  };

  const validarAlSalir = (
    evento: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const nombreCampo = evento.target.name as keyof FormPlanta;
    const mensaje = validarCampo(nombreCampo, evento.target.value);

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      [nombreCampo]: mensaje,
    }));

    if (!mensaje) {
      setForm((formActual) => ({
        ...formActual,
        [nombreCampo]: limpiarEspacios(formActual[nombreCampo]),
      }));
    }
  };

  const toggleCategoria = (idCategoria: number) => {
    setCategoriasSeleccionadas((seleccionadasActuales) => {
      if (seleccionadasActuales.includes(idCategoria)) {
        return seleccionadasActuales.filter((idActual) => idActual !== idCategoria);
      }

      return [...seleccionadasActuales, idCategoria];
    });

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      categorias: "",
    }));
  };

  const toggleSintoma = (idSintoma: number) => {
    setSintomasSeleccionados((seleccionadosActuales) => {
      if (seleccionadosActuales.includes(idSintoma)) {
        return seleccionadosActuales.filter((idActual) => idActual !== idSintoma);
      }

      return [...seleccionadosActuales, idSintoma];
    });

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      sintomas: "",
    }));
  };

  const seleccionarImagen = (
    evento: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivo = evento.target.files?.[0];

    if (!archivo) {
      return;
    }

    const formatosPermitidos = ["image/jpeg", "image/png", "image/webp"];
    const tamanoMaximo = 3 * 1024 * 1024;

    if (!formatosPermitidos.includes(archivo.type)) {
      evento.target.value = "";

      setErrores((erroresActuales) => ({
        ...erroresActuales,
        imagen: "Solo se permiten imágenes JPG, PNG o WEBP.",
      }));

      void Swal.fire({
        title: "Formato no permitido",
        text: "Solo puedes subir imágenes JPG, PNG o WEBP.",
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });

      return;
    }

    if (archivo.size > tamanoMaximo) {
      evento.target.value = "";

      setErrores((erroresActuales) => ({
        ...erroresActuales,
        imagen: "La imagen no debe superar los 3 MB.",
      }));

      void Swal.fire({
        title: "Imagen muy pesada",
        text: "La imagen no debe superar los 3 MB.",
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });

      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImagen(archivo);
    setPreview(URL.createObjectURL(archivo));

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      imagen: "",
    }));
  };

  const quitarImagenNueva = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImagen(null);
    setPreview(null);

    const inputImagen = document.getElementById(
      "imagenPlantaEditar"
    ) as HTMLInputElement | null;

    if (inputImagen) {
      inputImagen.value = "";
    }

    setErrores((erroresActuales) => ({
      ...erroresActuales,
      imagen: "",
    }));
  };

  const obtenerImagenActual = (): string | null => {
    if (preview) {
      return preview;
    }

    if (!imagenActual) {
      return null;
    }

    if (
      imagenActual.startsWith("http://") ||
      imagenActual.startsWith("https://")
    ) {
      return imagenActual;
    }

    const imagenLimpia = imagenActual
      .replace(/^\/+/, "")
      .replace(/^uploads\//, "");

    return `${API_URL}/uploads/${imagenLimpia}`;
  };

  const guardarCambios = async (
    evento: React.FormEvent<HTMLFormElement>
  ) => {
    evento.preventDefault();

    if (!token || !id) {
      navigate("/login");
      return;
    }

    const erroresFormulario = validarFormulario();
    setErrores(erroresFormulario);

    const primerError = Object.values(erroresFormulario).find(Boolean);

    if (primerError) {
      await Swal.fire({
        title: "Formulario incompleto",
        text: primerError,
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });

      const primerCampoConError = document.querySelector(
        ".admin-field-error"
      ) as HTMLElement | null;

      primerCampoConError?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      Object.entries(form).forEach(([campo, valor]) => {
        formData.append(campo, limpiarEspacios(valor));
      });

      formData.append(
        "categorias",
        JSON.stringify(categoriasSeleccionadas)
      );

      /*
       * Compatibilidad temporal con el campo antiguo.
       * La primera categoría seleccionada funciona
       * como categoría principal.
       */
      formData.append("id_categoria", String(categoriasSeleccionadas[0]));

      formData.append("sintomas", JSON.stringify(sintomasSeleccionados));

      if (imagen) {
        formData.append("imagen_principal", imagen);
      }

      const respuesta = await fetch(
        `${API_URL}/api/admin/plantas/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await leerRespuesta<RespuestaApi>(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          obtenerMensajeApi(data, "No se pudo actualizar la planta")
        );
      }

      await Swal.fire({
        title: "Planta actualizada",
        text: "Los cambios se guardaron correctamente. La planta volvió a borrador.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });

      navigate("/admin/plantas");
    } catch (error: unknown) {
      const mensaje =
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la planta";

      await Swal.fire({
        title: "Ocurrió un problema",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setLoading(false);
    }
  };

  const claseCampo = (campo: keyof FormPlanta): string =>
    errores[campo] ? "admin-field admin-field-error" : "admin-field";

  if (loadingInicial) {
    return (
      <AdminLayout>
        <section className="admin-dashboard-card">
          <p className="admin-muted">Cargando planta...</p>
        </section>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Gestión de plantas</span>

          <h1>Editar planta medicinal</h1>

          <p>
            Actualiza la información capturada. Al guardar, la planta volverá a
            estado borrador para una nueva revisión.
          </p>
        </div>

        <button
          type="button"
          className="admin-secondary-btn"
          onClick={() => navigate("/admin/plantas")}
          disabled={loading}
        >
          <ArrowLeft size={18} />
          Volver
        </button>
      </section>

      <form
        className="admin-form"
        onSubmit={guardarCambios}
        noValidate
      >
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Información básica</h2>

          <div className="admin-form-grid">
            <div className={claseCampo("nombre_comun")}>
              <label htmlFor="nombre_comun">
                Nombre común <span aria-hidden="true">*</span>
              </label>

              <input
                id="nombre_comun"
                type="text"
                name="nombre_comun"
                value={form.nombre_comun}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                minLength={2}
                maxLength={100}
                placeholder="Ejemplo: Árnica mexicana"
                aria-invalid={Boolean(errores.nombre_comun)}
              />

              {errores.nombre_comun && (
                <small className="admin-error-text">
                  {errores.nombre_comun}
                </small>
              )}
            </div>

            <div className={claseCampo("nombre_cientifico")}>
              <label htmlFor="nombre_cientifico">
                Nombre científico <span aria-hidden="true">*</span>
              </label>

              <input
                id="nombre_cientifico"
                type="text"
                name="nombre_cientifico"
                value={form.nombre_cientifico}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                minLength={3}
                maxLength={150}
                placeholder="Ejemplo: Heterotheca inuloides"
                aria-invalid={Boolean(errores.nombre_cientifico)}
              />

              {errores.nombre_cientifico && (
                <small className="admin-error-text">
                  {errores.nombre_cientifico}
                </small>
              )}
            </div>

            <div className={claseCampo("familia_botanica")}>
              <label htmlFor="familia_botanica">
                Familia botánica <span aria-hidden="true">*</span>
              </label>

              <input
                id="familia_botanica"
                type="text"
                name="familia_botanica"
                value={form.familia_botanica}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                minLength={2}
                maxLength={100}
                placeholder="Ejemplo: Asteraceae"
                aria-invalid={Boolean(errores.familia_botanica)}
              />

              {errores.familia_botanica && (
                <small className="admin-error-text">
                  {errores.familia_botanica}
                </small>
              )}
            </div>
          </div>

          <div
            className={
              errores.categorias
                ? "admin-field admin-field-error"
                : "admin-field"
            }
          >
            <label>
              Categorías medicinales <span aria-hidden="true">*</span>
            </label>

            <p className="admin-muted">
              Selecciona una o varias categorías. La primera será la categoría
              principal.
            </p>

            {categorias.length === 0 ? (
              <p className="admin-muted">No hay categorías registradas.</p>
            ) : (
              <div className="admin-symptoms-grid">
                {categorias.map((categoria) => {
                  const seleccionada = categoriasSeleccionadas.includes(
                    categoria.id_categoria
                  );

                  return (
                    <button
                      type="button"
                      key={categoria.id_categoria}
                      className={`admin-symptom-chip ${
                        seleccionada ? "selected" : ""
                      }`}
                      onClick={() =>
                        toggleCategoria(categoria.id_categoria)
                      }
                      title={categoria.descripcion || categoria.nombre}
                      aria-pressed={seleccionada}
                    >
                      {seleccionada && <Check size={15} />}
                      {categoria.nombre}
                    </button>
                  );
                })}
              </div>
            )}

            {errores.categorias && (
              <small className="admin-error-text">
                {errores.categorias}
              </small>
            )}

            {categoriasSeleccionadas.length > 0 && (
              <small className="admin-muted">
                {categoriasSeleccionadas.length}{" "}
                {categoriasSeleccionadas.length === 1
                  ? "categoría seleccionada"
                  : "categorías seleccionadas"}
                .
              </small>
            )}
          </div>

          <div className={claseCampo("descripcion")}>
            <label htmlFor="descripcion">
              Descripción general <span aria-hidden="true">*</span>
            </label>

            <textarea
              id="descripcion"
              name="descripcion"
              value={form.descripcion}
              onChange={cambiarValor}
              onBlur={validarAlSalir}
              rows={4}
              minLength={10}
              maxLength={2000}
              aria-invalid={Boolean(errores.descripcion)}
            />

            <small className="admin-muted">
              {form.descripcion.length}/2000
            </small>

            {errores.descripcion && (
              <small className="admin-error-text">
                {errores.descripcion}
              </small>
            )}
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("habitat")}>
              <label htmlFor="habitat">
                Hábitat <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="habitat"
                name="habitat"
                value={form.habitat}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1000}
                aria-invalid={Boolean(errores.habitat)}
              />

              <small className="admin-muted">
                {form.habitat.length}/1000
              </small>

              {errores.habitat && (
                <small className="admin-error-text">
                  {errores.habitat}
                </small>
              )}
            </div>

            <div className={claseCampo("distribucion_geografica")}>
              <label htmlFor="distribucion_geografica">
                Distribución geográfica <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="distribucion_geografica"
                name="distribucion_geografica"
                value={form.distribucion_geografica}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1000}
                aria-invalid={Boolean(errores.distribucion_geografica)}
              />

              <small className="admin-muted">
                {form.distribucion_geografica.length}/1000
              </small>

              {errores.distribucion_geografica && (
                <small className="admin-error-text">
                  {errores.distribucion_geografica}
                </small>
              )}
            </div>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Uso medicinal</h2>

          <div className={claseCampo("indicaciones")}>
            <label htmlFor="indicaciones">
              Indicaciones y uso tradicional <span aria-hidden="true">*</span>
            </label>

            <textarea
              id="indicaciones"
              name="indicaciones"
              value={form.indicaciones}
              onChange={cambiarValor}
              onBlur={validarAlSalir}
              rows={4}
              minLength={10}
              maxLength={2000}
              aria-invalid={Boolean(errores.indicaciones)}
            />

            <small className="admin-muted">
              {form.indicaciones.length}/2000
            </small>

            {errores.indicaciones && (
              <small className="admin-error-text">
                {errores.indicaciones}
              </small>
            )}
          </div>

          <div className={claseCampo("beneficios")}>
            <label htmlFor="beneficios">
              Beneficios <span aria-hidden="true">*</span>
            </label>

            <textarea
              id="beneficios"
              name="beneficios"
              value={form.beneficios}
              onChange={cambiarValor}
              onBlur={validarAlSalir}
              rows={4}
              minLength={10}
              maxLength={2000}
              aria-invalid={Boolean(errores.beneficios)}
            />

            <small className="admin-muted">
              {form.beneficios.length}/2000
            </small>

            {errores.beneficios && (
              <small className="admin-error-text">
                {errores.beneficios}
              </small>
            )}
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("parte_utilizada")}>
              <label htmlFor="parte_utilizada">
                Parte utilizada <span aria-hidden="true">*</span>
              </label>

              <input
                id="parte_utilizada"
                type="text"
                name="parte_utilizada"
                value={form.parte_utilizada}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                minLength={2}
                maxLength={250}
                placeholder="Hojas, raíz, flores..."
                aria-invalid={Boolean(errores.parte_utilizada)}
              />

              {errores.parte_utilizada && (
                <small className="admin-error-text">
                  {errores.parte_utilizada}
                </small>
              )}
            </div>

            <div className={claseCampo("presentaciones")}>
              <label htmlFor="presentaciones">
                Presentaciones <span aria-hidden="true">*</span>
              </label>

              <input
                id="presentaciones"
                type="text"
                name="presentaciones"
                value={form.presentaciones}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                minLength={2}
                maxLength={300}
                placeholder="Infusión, cápsulas, pomada..."
                aria-invalid={Boolean(errores.presentaciones)}
              />

              {errores.presentaciones && (
                <small className="admin-error-text">
                  {errores.presentaciones}
                </small>
              )}
            </div>
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("preparacion")}>
              <label htmlFor="preparacion">
                Preparación <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="preparacion"
                name="preparacion"
                value={form.preparacion}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1500}
                aria-invalid={Boolean(errores.preparacion)}
              />

              <small className="admin-muted">
                {form.preparacion.length}/1500
              </small>

              {errores.preparacion && (
                <small className="admin-error-text">
                  {errores.preparacion}
                </small>
              )}
            </div>

            <div className={claseCampo("administracion")}>
              <label htmlFor="administracion">
                Administración <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="administracion"
                name="administracion"
                value={form.administracion}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1500}
                aria-invalid={Boolean(errores.administracion)}
              />

              <small className="admin-muted">
                {form.administracion.length}/1500
              </small>

              {errores.administracion && (
                <small className="admin-error-text">
                  {errores.administracion}
                </small>
              )}
            </div>
          </div>

          <div className={claseCampo("dosis")}>
            <label htmlFor="dosis">
              Dosis <span aria-hidden="true">*</span>
            </label>

            <textarea
              id="dosis"
              name="dosis"
              value={form.dosis}
              onChange={cambiarValor}
              onBlur={validarAlSalir}
              rows={3}
              minLength={3}
              maxLength={500}
              aria-invalid={Boolean(errores.dosis)}
            />

            <small className="admin-muted">{form.dosis.length}/500</small>

            {errores.dosis && (
              <small className="admin-error-text">{errores.dosis}</small>
            )}
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Seguridad</h2>

          <div className="admin-form-grid">
            <div className={claseCampo("contraindicaciones")}>
              <label htmlFor="contraindicaciones">
                Contraindicaciones <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="contraindicaciones"
                name="contraindicaciones"
                value={form.contraindicaciones}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1500}
                aria-invalid={Boolean(errores.contraindicaciones)}
              />

              <small className="admin-muted">
                {form.contraindicaciones.length}/1500
              </small>

              {errores.contraindicaciones && (
                <small className="admin-error-text">
                  {errores.contraindicaciones}
                </small>
              )}
            </div>

            <div className={claseCampo("efectos_secundarios")}>
              <label htmlFor="efectos_secundarios">
                Efectos secundarios <span aria-hidden="true">*</span>
              </label>

              <textarea
                id="efectos_secundarios"
                name="efectos_secundarios"
                value={form.efectos_secundarios}
                onChange={cambiarValor}
                onBlur={validarAlSalir}
                rows={4}
                minLength={5}
                maxLength={1500}
                aria-invalid={Boolean(errores.efectos_secundarios)}
              />

              <small className="admin-muted">
                {form.efectos_secundarios.length}/1500
              </small>

              {errores.efectos_secundarios && (
                <small className="admin-error-text">
                  {errores.efectos_secundarios}
                </small>
              )}
            </div>
          </div>

          <div className={claseCampo("interacciones")}>
            <label htmlFor="interacciones">
              Interacciones con medicamentos <span aria-hidden="true">*</span>
            </label>

            <textarea
              id="interacciones"
              name="interacciones"
              value={form.interacciones}
              onChange={cambiarValor}
              onBlur={validarAlSalir}
              rows={3}
              minLength={5}
              maxLength={1500}
              aria-invalid={Boolean(errores.interacciones)}
            />

            <small className="admin-muted">
              {form.interacciones.length}/1500
            </small>

            {errores.interacciones && (
              <small className="admin-error-text">
                {errores.interacciones}
              </small>
            )}
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="embarazo_lactancia">
                Embarazo y lactancia <span aria-hidden="true">*</span>
              </label>

              <select
                id="embarazo_lactancia"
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
              <label htmlFor="nivel_evidencia">
                Nivel de evidencia <span aria-hidden="true">*</span>
              </label>

              <select
                id="nivel_evidencia"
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

        <section
          className={
            errores.sintomas
              ? "admin-dashboard-card admin-field-error"
              : "admin-dashboard-card"
          }
        >
          <h2 className="admin-section-title">
            Síntomas relacionados <span aria-hidden="true">*</span>
          </h2>

          <p className="admin-muted">
            Selecciona los síntomas para los que esta planta se utiliza
            tradicionalmente.
          </p>

          {sintomas.length === 0 ? (
            <p className="admin-muted">No hay síntomas registrados.</p>
          ) : (
            Object.entries(sintomasAgrupados).map(
              ([tipo, sintomasDelTipo]) => (
                <div
                  key={tipo}
                  style={{ marginBottom: "1.5rem" }}
                >
                  <h3 style={{ marginBottom: "0.75rem" }}>{tipo}</h3>

                  <div className="admin-symptoms-grid">
                    {sintomasDelTipo.map((sintoma) => {
                      const seleccionado = sintomasSeleccionados.includes(
                        sintoma.id_sintoma
                      );

                      return (
                        <button
                          type="button"
                          key={sintoma.id_sintoma}
                          className={`admin-symptom-chip ${
                            seleccionado ? "selected" : ""
                          }`}
                          onClick={() =>
                            toggleSintoma(sintoma.id_sintoma)
                          }
                          title={sintoma.descripcion || sintoma.nombre}
                          aria-pressed={seleccionado}
                        >
                          {seleccionado && <Check size={15} />}
                          {sintoma.nombre}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            )
          )}

          {errores.sintomas && (
            <small className="admin-error-text">{errores.sintomas}</small>
          )}

          {sintomasSeleccionados.length > 0 && (
            <small className="admin-muted">
              {sintomasSeleccionados.length}{" "}
              {sintomasSeleccionados.length === 1
                ? "síntoma seleccionado"
                : "síntomas seleccionados"}
              .
            </small>
          )}
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Imagen principal</h2>

          <div className="admin-upload-card">
            <div>
              <label className="admin-upload-label">Imagen de la planta</label>

              <p>
                Puedes conservar la imagen actual o elegir una nueva. Formatos:
                JPG, PNG o WEBP. Tamaño máximo: 3 MB.
              </p>

              <input
                id="imagenPlantaEditar"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={seleccionarImagen}
                hidden
              />

              <div
                style={{
                  display: "flex",
                  gap: "0.75rem",
                  flexWrap: "wrap",
                }}
              >
                <label
                  htmlFor="imagenPlantaEditar"
                  className="admin-secondary-btn"
                >
                  <ImagePlus size={18} />
                  Cambiar imagen
                </label>

                {preview && (
                  <button
                    type="button"
                    className="admin-secondary-btn"
                    onClick={quitarImagenNueva}
                  >
                    <X size={18} />
                    Descartar imagen nueva
                  </button>
                )}
              </div>

              {imagen && (
                <small className="admin-muted">
                  Archivo seleccionado: {imagen.name}
                </small>
              )}

              {errores.imagen && (
                <small className="admin-error-text">{errores.imagen}</small>
              )}
            </div>

            <div className="admin-preview">
              {obtenerImagenActual() ? (
                <img
                  src={obtenerImagenActual() || ""}
                  alt="Vista previa de la planta"
                  onError={(evento) => {
                    evento.currentTarget.onerror = null;
                    evento.currentTarget.src =
                      "https://placehold.co/600x400?text=Sin+imagen";
                  }}
                />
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
            disabled={loading}
          >
            Cancelar
          </button>

          <button
            type="submit"
            className="admin-primary-btn"
            disabled={loading}
          >
            <Save size={18} />
            {loading ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}