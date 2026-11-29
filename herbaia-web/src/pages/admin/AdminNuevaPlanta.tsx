import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Check, ImagePlus, Save, X } from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

import { obtenerToken, obtenerUsuarioSesion } from "../../utils/auth";
import { guardarOperacion } from "../../services/offlineDB";
import { API_URL } from "../../config/api";
import {
  guardarCategorias,
  guardarSintomas,
  obtenerCategoriasOffline,
  obtenerSintomasOffline,
} from "../../services/catalogosOffline";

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
  id_planta?: number;
  codigo?: string;
  planta?: { id_planta: number; nombre_comun: string; nombre_cientifico: string };
};

type CampoTextoConfig = {
  campo: keyof FormPlanta;
  etiqueta: string;
  minimo: number;
  maximo: number;
  obligatorio: boolean;
};

const formularioInicial: FormPlanta = {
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
  /^[\p{L}\s.'()/-]+$/u;

const REGEX_NOMBRE_CIENTIFICO =
  /^[\p{L}\s.()/-]+$/u;

const REGEX_TEXTO_GENERAL =
  /^[\p{L}0-9\s.,;:()'"¿?¡!%/+°ºª#&\-–—]+$/u;

const CAMPOS_TEXTO: CampoTextoConfig[] = [
  { campo: "descripcion", etiqueta: "La descripción general", minimo: 10, maximo: 2000, obligatorio: true },
  { campo: "habitat", etiqueta: "El hábitat", minimo: 5, maximo: 1000, obligatorio: true },
  { campo: "distribucion_geografica", etiqueta: "La distribución geográfica", minimo: 5, maximo: 1000, obligatorio: true },
  { campo: "indicaciones", etiqueta: "Las indicaciones", minimo: 10, maximo: 2000, obligatorio: true },
  { campo: "beneficios", etiqueta: "Los beneficios", minimo: 10, maximo: 2000, obligatorio: true },
  { campo: "parte_utilizada", etiqueta: "La parte utilizada", minimo: 2, maximo: 250, obligatorio: true },
  { campo: "preparacion", etiqueta: "La preparación", minimo: 5, maximo: 1500, obligatorio: true },
  { campo: "administracion", etiqueta: "La administración", minimo: 5, maximo: 1500, obligatorio: true },
  { campo: "dosis", etiqueta: "La dosis", minimo: 3, maximo: 500, obligatorio: true },
  { campo: "contraindicaciones", etiqueta: "Las contraindicaciones", minimo: 5, maximo: 1500, obligatorio: true },
  { campo: "efectos_secundarios", etiqueta: "Los efectos secundarios", minimo: 5, maximo: 1500, obligatorio: true },
  { campo: "interacciones", etiqueta: "Las interacciones", minimo: 5, maximo: 1500, obligatorio: true },
  { campo: "presentaciones", etiqueta: "Las presentaciones", minimo: 2, maximo: 300, obligatorio: true },
];

const limpiarEspacios = (valor: string): string =>
  valor.replace(/\s+/g, " ").trim();

const contieneSoloNumeros = (valor: string): boolean =>
  /^\d+(?:[.,]\d+)?$/.test(valor.trim());

const tieneLetras = (valor: string): boolean =>
  /\p{L}/u.test(valor);

const obtenerMensajeApi = (
  data: RespuestaApi,
  mensajePredeterminado: string
): string => data.mensaje || data.message || mensajePredeterminado;

async function leerRespuesta(
  respuesta: Response
): Promise<RespuestaApi | unknown[]> {
  try {
    return await respuesta.json();
  } catch {
    return {};
  }
}

export default function AdminNuevaPlanta() {
  const navigate = useNavigate();
  const token = obtenerToken();

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<number[]>([]);
  const [sintomas, setSintomas] = useState<Sintoma[]>([]);
  const [sintomasSeleccionados, setSintomasSeleccionados] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDatos, setLoadingDatos] = useState(true);
  const [imagen, setImagen] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [form, setForm] = useState<FormPlanta>(formularioInicial);
  const [errores, setErrores] = useState<ErroresFormulario>({});

  useEffect(() => {
    let activo = true;

    const cargarDatos = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      setLoadingDatos(true);

      try {
        // Mostrar primero los catálogos almacenados localmente.
        const [categoriasLocales, sintomasLocales] = await Promise.all([
          obtenerCategoriasOffline(),
          obtenerSintomasOffline(),
        ]);

        if (!activo) return;
        setCategorias(categoriasLocales);
        setSintomas(sintomasLocales);

        if (!navigator.onLine) {
          if (categoriasLocales.length === 0 || sintomasLocales.length === 0) {
            await Swal.fire({
              title: "Datos offline no disponibles",
              text: "Conéctate a internet al menos una vez para descargar categorías y síntomas.",
              icon: "warning",
              confirmButtonColor: "#4c5f4e",
            });
          }
          return;
        }

        const [resCategorias, resSintomas] = await Promise.all([
          fetch(`${API_URL}/api/categorias`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/sintomas`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const dataCategorias = await leerRespuesta(resCategorias);
        const dataSintomas = await leerRespuesta(resSintomas);

        if (!resCategorias.ok) {
          throw new Error(obtenerMensajeApi(dataCategorias as RespuestaApi, "No se pudieron cargar las categorías"));
        }
        if (!resSintomas.ok) {
          throw new Error(obtenerMensajeApi(dataSintomas as RespuestaApi, "No se pudieron cargar los síntomas"));
        }
        if (!Array.isArray(dataCategorias) || !Array.isArray(dataSintomas)) {
          throw new Error("El servidor devolvió catálogos inválidos.");
        }

        await Promise.all([
          guardarCategorias(dataCategorias as Categoria[]),
          guardarSintomas(dataSintomas as Sintoma[]),
        ]);

        if (!activo) return;
        setCategorias(dataCategorias as Categoria[]);
        setSintomas(dataSintomas as Sintoma[]);
      } catch (error: unknown) {
        if (!activo) return;
        console.error("Error al cargar catálogos:", error);

        try {
          const [categoriasLocales, sintomasLocales] = await Promise.all([
            obtenerCategoriasOffline(),
            obtenerSintomasOffline(),
          ]);
          if (!activo) return;
          setCategorias(categoriasLocales);
          setSintomas(sintomasLocales);
          if (categoriasLocales.length > 0 && sintomasLocales.length > 0) return;
        } catch (errorLocal) {
          console.error("Error al leer catálogos offline:", errorLocal);
        }

        if (activo) {
          await Swal.fire({
            title: "Catálogos no disponibles",
            text: "No se pudieron cargar las categorías o los síntomas. Verifica tu conexión.",
            icon: "warning",
            confirmButtonColor: "#4c5f4e",
          });
        }
      } finally {
        if (activo) setLoadingDatos(false);
      }
    };

    void cargarDatos();
    return () => { activo = false; };
  }, [navigate, token]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const sintomasAgrupados = useMemo(() => {
    const grupos = sintomas.reduce<Record<string, Sintoma[]>>((resultado, sintoma) => {
      const tipo = sintoma.tipo?.trim() || "Otros";
      if (!resultado[tipo]) resultado[tipo] = [];
      resultado[tipo].push(sintoma);
      return resultado;
    }, {});

    Object.values(grupos).forEach((grupo) => {
      grupo.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    });

    return grupos;
  }, [sintomas]);

  const validarCampo = (nombre: keyof FormPlanta, valorOriginal: string): string => {
    const valor = limpiarEspacios(valorOriginal);

    if (nombre === "nombre_comun") {
      if (!valor) return "El nombre común es obligatorio.";
      if (valor.length < 2 || valor.length > 100) return "Debe tener entre 2 y 100 caracteres.";
      if (contieneSoloNumeros(valor)) return "No puede contener solamente números.";
      if (!tieneLetras(valor)) return "Debe contener al menos una letra.";
      if (!REGEX_NOMBRE.test(valor)) return "Contiene caracteres no permitidos.";
      return "";
    }

    if (nombre === "nombre_cientifico") {
      if (!valor) return "El nombre científico es obligatorio.";
      if (valor.length < 3 || valor.length > 150) return "Debe tener entre 3 y 150 caracteres.";
      if (contieneSoloNumeros(valor)) return "No puede contener solamente números.";
      if (!tieneLetras(valor)) return "Debe contener al menos una letra.";
      if (!REGEX_NOMBRE_CIENTIFICO.test(valor)) return "Contiene caracteres no permitidos.";
      return "";
    }

    if (nombre === "familia_botanica") {
      if (!valor) return "La familia botánica es obligatoria.";
      if (valor.length < 2 || valor.length > 100) return "Debe tener entre 2 y 100 caracteres.";
      if (contieneSoloNumeros(valor)) return "No puede contener solamente números.";
      if (!tieneLetras(valor)) return "Debe contener al menos una letra.";
      if (!REGEX_NOMBRE.test(valor)) return "Contiene caracteres no permitidos.";
      return "";
    }

    const configuracion = CAMPOS_TEXTO.find((campo) => campo.campo === nombre);
    if (!configuracion) return "";

    if (configuracion.obligatorio && !valor) return `${configuracion.etiqueta} es obligatoria.`;
    if (!valor) return "";
    if (valor.length < configuracion.minimo || valor.length > configuracion.maximo) {
      return `Debe tener entre ${configuracion.minimo} y ${configuracion.maximo} caracteres.`;
    }
    if (contieneSoloNumeros(valor)) return "No puede contener solamente números.";
    if (!tieneLetras(valor)) return "Debe contener al menos una letra.";
    if (!REGEX_TEXTO_GENERAL.test(valor)) return "Contiene caracteres no permitidos.";

    return "";
  };

  const validarFormulario = (): ErroresFormulario => {
    const nuevosErrores: ErroresFormulario = {};

    (Object.keys(form) as Array<keyof FormPlanta>).forEach((campo) => {
      const mensaje = validarCampo(campo, form[campo]);
      if (mensaje) nuevosErrores[campo] = mensaje;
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
    evento: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = evento.target;
    const nombreCampo = name as keyof FormPlanta;
    let nuevoValor = value;

    if (evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement) {
      nuevoValor = value.replace(/^\s+/, "").replace(/\s{3,}/g, "  ");
    }

    if (nombreCampo === "nombre_cientifico") {
      ultimoNombre.current = limpiarEspacios(nuevoValor);
      consultaDuplicado.current++;
    }
    setForm((actual) => ({ ...actual, [nombreCampo]: nuevoValor }));
    setErrores((actuales) => ({ ...actuales, [nombreCampo]: "" }));
  };

  const consultaDuplicado = useRef(0);
  const ultimoNombre = useRef("");

  const comprobarDuplicado = async (nombre: string) => {
    const consulta = ++consultaDuplicado.current;
    if (!navigator.onLine || !token || loading) return;
    const claveEspecie = (valor: string) => {
      const partes = valor.trim().toLowerCase().split(/\s+/);
      if (partes.some(p => p === "×" || p === "x" || /^(subsp\.?|ssp\.?|var\.?|f\.|forma)$/.test(p))) {
        return partes.join(" ");
      }
      return partes.slice(0, 2).join(" ");
    };
    if (nombre.trim().split(/\s+/).length < 2) return;
    try {
      const respuesta = await fetch(`${API_URL}/api/admin/plantas`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!respuesta.ok) return;
      const datos: unknown = await respuesta.json();
      if (!Array.isArray(datos) || consulta !== consultaDuplicado.current || ultimoNombre.current !== nombre) return;
      const existente = datos.find((p: { nombre_cientifico?: string }) =>
        typeof p.nombre_cientifico === "string" && claveEspecie(p.nombre_cientifico) === claveEspecie(nombre)
      );
      if (!existente || Swal.isVisible()) return;
      const decision = await Swal.fire({
        title: "Esta planta ya existe",
        text: `${existente.nombre_comun} (${existente.nombre_cientifico}) ya está registrada. Los datos de este formulario no se copiarán automáticamente.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Complementar información",
        cancelButtonText: "Volver al formulario",
        confirmButtonColor: "#4c5f4e",
      });
      if (decision.isConfirmed && consulta === consultaDuplicado.current) navigate(`/admin/plantas/editar/${existente.id_planta}`);
    } catch (error) {
      console.warn("No se pudo comprobar la especie anticipadamente:", error);
    }
  };

  const validarAlSalir = (
    evento: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const nombreCampo = evento.target.name as keyof FormPlanta;
    const mensaje = validarCampo(nombreCampo, evento.target.value);

    setErrores((actuales) => ({ ...actuales, [nombreCampo]: mensaje }));

    if (!mensaje) {
      if (nombreCampo === "nombre_cientifico") {
        const nombre = limpiarEspacios(evento.target.value);
        ultimoNombre.current = nombre;
        void comprobarDuplicado(nombre);
      }
      setForm((actual) => ({
        ...actual,
        [nombreCampo]: limpiarEspacios(actual[nombreCampo]),
      }));
    }
  };

  const toggleCategoria = (idCategoria: number) => {
    setCategoriasSeleccionadas((actuales) =>
      actuales.includes(idCategoria)
        ? actuales.filter((id) => id !== idCategoria)
        : [...actuales, idCategoria]
    );
    setErrores((actuales) => ({ ...actuales, categorias: "" }));
  };

  const toggleSintoma = (idSintoma: number) => {
    setSintomasSeleccionados((actuales) =>
      actuales.includes(idSintoma)
        ? actuales.filter((id) => id !== idSintoma)
        : [...actuales, idSintoma]
    );
    setErrores((actuales) => ({ ...actuales, sintomas: "" }));
  };

  const seleccionarImagen = (evento: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;

    const formatosPermitidos = ["image/jpeg", "image/png", "image/webp"];
    const tamanoMaximo = 3 * 1024 * 1024;

    if (!formatosPermitidos.includes(archivo.type)) {
      evento.target.value = "";
      setErrores((actuales) => ({ ...actuales, imagen: "Solo se permiten imágenes JPG, PNG o WEBP." }));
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
      setErrores((actuales) => ({ ...actuales, imagen: "La imagen no debe superar los 3 MB." }));
      void Swal.fire({
        title: "Imagen muy pesada",
        text: "La imagen no debe superar los 3 MB.",
        icon: "warning",
        confirmButtonColor: "#4c5f4e",
      });
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    const nuevaPreview = URL.createObjectURL(archivo);
    setImagen(archivo);
    setPreview(nuevaPreview);
    setErrores((actuales) => ({ ...actuales, imagen: "" }));
  };

  const quitarImagen = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImagen(null);
    setPreview(null);

    const inputImagen = document.getElementById("imagenPlanta") as HTMLInputElement | null;
    if (inputImagen) inputImagen.value = "";

    setErrores((actuales) => ({ ...actuales, imagen: "" }));
  };

  const guardarPlanta = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    consultaDuplicado.current++;
    if (loading) return;

    const tokenActual = obtenerToken();
    const usuario = obtenerUsuarioSesion();

    if (!tokenActual || !usuario) {
      navigate("/login");
      return;
    }

    if (usuario.rol !== "admin" || !Number.isInteger(usuario.id_usuario)) {
      await Swal.fire({
        title: "Acceso no autorizado",
        text: "Necesitas una sesión de administrador para registrar plantas.",
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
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
      document.querySelector(".admin-field-error")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    const datosPlanta = Object.fromEntries(
      Object.entries(form).map(([campo, valor]) => [campo, limpiarEspacios(valor)])
    );

    const datosPendientes = {
      ...datosPlanta,
      categorias: [...categoriasSeleccionadas],
      sintomas: [...sintomasSeleccionados],
    };

    // Solo se encola cuando el navegador indica que no hay conexión.
    // Un fallo tras enviar un POST puede significar que Railway sí lo registró.
    if (!navigator.onLine) {
      if (imagen) {
        const confirmacion = await Swal.fire({
          title: "La imagen no se guardará offline",
          text: "Se conservarán los datos de la planta, categorías y síntomas, pero no la imagen seleccionada. ¿Deseas continuar?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Guardar sin imagen",
          cancelButtonText: "Volver al formulario",
          confirmButtonColor: "#4c5f4e",
        });
        if (!confirmacion.isConfirmed) return;
      }

      try {
        setLoading(true);
        await guardarOperacion(
          "CREAR_PLANTA",
          datosPendientes,
          String(usuario.id_usuario)
        );
        await Swal.fire({
          title: "Planta guardada en este dispositivo",
          text: "El borrador quedó pendiente de sincronización. Todavía no se ha registrado en Railway.",
          icon: "success",
          confirmButtonColor: "#4c5f4e",
        });
        navigate("/admin/plantas");
      } catch (error: unknown) {
        const mensaje = error instanceof Error ? error.message : "No se pudo guardar localmente.";
        await Swal.fire({
          title: "No se pudo guardar offline",
          text: mensaje,
          icon: "error",
          confirmButtonColor: "#b85c50",
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      Object.entries(datosPlanta).forEach(([campo, valor]) => {
        formData.append(campo, valor);
      });
      formData.append("categorias", JSON.stringify(categoriasSeleccionadas));
      formData.append("id_categoria", String(categoriasSeleccionadas[0]));
      formData.append("sintomas", JSON.stringify(sintomasSeleccionados));
      if (imagen) formData.append("imagen_principal", imagen);

      const respuesta = await fetch(`${API_URL}/api/admin/plantas`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenActual}` },
        body: formData,
      });
      const data = await leerRespuesta(respuesta) as RespuestaApi;
      if (respuesta.status === 409 && data.codigo === "PLANTA_DUPLICADA" && data.planta) {
        const existente = data.planta;
        const decision = await Swal.fire({
          title: "Esta planta ya existe",
          text: `${existente.nombre_comun} (${existente.nombre_cientifico}) ya está registrada. Puedes abrir su ficha y complementar los datos. Los datos de este formulario no se copiarán automáticamente.`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Complementar información",
          cancelButtonText: "Volver al formulario",
          confirmButtonColor: "#4c5f4e",
        });
        if (decision.isConfirmed) navigate(`/admin/plantas/editar/${existente.id_planta}`);
        return;
      }
      if (!respuesta.ok) {
        throw new Error(obtenerMensajeApi(data, "No se pudo crear la planta"));
      }
      await Swal.fire({
        title: "Planta creada",
        text: "La planta se guardó correctamente en Railway como borrador.",
        icon: "success",
        confirmButtonColor: "#4c5f4e",
      });
      navigate("/admin/plantas");
    } catch (error: unknown) {
      const mensaje = error instanceof Error ? error.message : "No se pudo crear la planta";
      await Swal.fire({
        title: "No se confirmó el registro",
        text: `${mensaje}. Si se perdió la conexión durante el envío, revisa primero el catálogo online antes de intentar guardar de nuevo, para evitar duplicados.`,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    } finally {
      setLoading(false);
    }
  };

  const claseCampo = (campo: keyof FormPlanta): string =>
    errores[campo] ? "admin-field admin-field-error" : "admin-field";

  if (loadingDatos) {
    return (
      <AdminLayout>
        <section className="admin-dashboard-card">
          <p className="admin-muted">Cargando formulario...</p>
        </section>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">Gestión de plantas</span>
          <h1>Registrar planta medicinal</h1>
          <p>Captura información completa para revisión científica y futuras recomendaciones inteligentes.</p>
        </div>

        <button type="button" className="admin-secondary-btn" onClick={() => navigate("/admin/plantas")} disabled={loading}>
          <ArrowLeft size={18} /> Volver
        </button>
      </section>

      {!navigator.onLine && (
        <section className="admin-dashboard-card" role="status">
          <p className="admin-muted">
            Sin conexión: el borrador se guardará en este dispositivo sin imagen.
            Permanecerá pendiente hasta que se implemente y ejecute la sincronización.
          </p>
        </section>
      )}

      <form className="admin-form" onSubmit={guardarPlanta} noValidate>
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Información básica</h2>

          <div className="admin-form-grid">
            <div className={claseCampo("nombre_comun")}>
              <label htmlFor="nombre_comun">Nombre común *</label>
              <input id="nombre_comun" type="text" name="nombre_comun" value={form.nombre_comun} onChange={cambiarValor} onBlur={validarAlSalir} minLength={2} maxLength={100} placeholder="Ejemplo: Ãrnica mexicana" aria-invalid={Boolean(errores.nombre_comun)} />
              {errores.nombre_comun && <small className="admin-error-text">{errores.nombre_comun}</small>}
            </div>

            <div className={claseCampo("nombre_cientifico")}>
              <label htmlFor="nombre_cientifico">Nombre científico *</label>
              <input id="nombre_cientifico" type="text" name="nombre_cientifico" value={form.nombre_cientifico} onChange={cambiarValor} onBlur={validarAlSalir} minLength={3} maxLength={150} placeholder="Ejemplo: Heterotheca inuloides" aria-invalid={Boolean(errores.nombre_cientifico)} />
              {errores.nombre_cientifico && <small className="admin-error-text">{errores.nombre_cientifico}</small>}
            </div>

            <div className={claseCampo("familia_botanica")}>
              <label htmlFor="familia_botanica">Familia botánica *</label>
              <input id="familia_botanica" type="text" name="familia_botanica" value={form.familia_botanica} onChange={cambiarValor} onBlur={validarAlSalir} minLength={2} maxLength={100} placeholder="Ejemplo: Asteraceae" aria-invalid={Boolean(errores.familia_botanica)} />
              {errores.familia_botanica && <small className="admin-error-text">{errores.familia_botanica}</small>}
            </div>
          </div>

          <div className={errores.categorias ? "admin-field admin-field-error" : "admin-field"}>
            <label>Categorías medicinales *</label>
            <p className="admin-muted">Selecciona una o varias categorías. La primera será la categoría principal.</p>
            <div className="admin-symptoms-grid">
              {categorias.map((categoria) => {
                const seleccionada = categoriasSeleccionadas.includes(categoria.id_categoria);
                return (
                  <button type="button" key={categoria.id_categoria} className={`admin-symptom-chip ${seleccionada ? "selected" : ""}`} onClick={() => toggleCategoria(categoria.id_categoria)} aria-pressed={seleccionada}>
                    {seleccionada && <Check size={15} />} {categoria.nombre}
                  </button>
                );
              })}
            </div>
            {errores.categorias && <small className="admin-error-text">{errores.categorias}</small>}
          </div>

          <div className={claseCampo("descripcion")}>
            <label htmlFor="descripcion">Descripción general *</label>
            <textarea id="descripcion" name="descripcion" value={form.descripcion} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={10} maxLength={2000} placeholder="Describe las características generales de la planta." />
            <small className="admin-muted">{form.descripcion.length}/2000</small>
            {errores.descripcion && <small className="admin-error-text">{errores.descripcion}</small>}
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("habitat")}>
              <label htmlFor="habitat">Hábitat *</label>
              <textarea id="habitat" name="habitat" value={form.habitat} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1000} placeholder="Describe el ambiente donde crece." />
              <small className="admin-muted">{form.habitat.length}/1000</small>
              {errores.habitat && <small className="admin-error-text">{errores.habitat}</small>}
            </div>

            <div className={claseCampo("distribucion_geografica")}>
              <label htmlFor="distribucion_geografica">Distribución geográfica *</label>
              <textarea id="distribucion_geografica" name="distribucion_geografica" value={form.distribucion_geografica} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1000} placeholder="Regiones o países donde se encuentra." />
              <small className="admin-muted">{form.distribucion_geografica.length}/1000</small>
              {errores.distribucion_geografica && <small className="admin-error-text">{errores.distribucion_geografica}</small>}
            </div>
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Uso medicinal</h2>

          <div className={claseCampo("indicaciones")}>
            <label htmlFor="indicaciones">Indicaciones y uso tradicional *</label>
            <textarea id="indicaciones" name="indicaciones" value={form.indicaciones} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={10} maxLength={2000} />
            <small className="admin-muted">{form.indicaciones.length}/2000</small>
            {errores.indicaciones && <small className="admin-error-text">{errores.indicaciones}</small>}
          </div>

          <div className={claseCampo("beneficios")}>
            <label htmlFor="beneficios">Beneficios *</label>
            <textarea id="beneficios" name="beneficios" value={form.beneficios} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={10} maxLength={2000} />
            <small className="admin-muted">{form.beneficios.length}/2000</small>
            {errores.beneficios && <small className="admin-error-text">{errores.beneficios}</small>}
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("parte_utilizada")}>
              <label htmlFor="parte_utilizada">Parte utilizada *</label>
              <input id="parte_utilizada" type="text" name="parte_utilizada" value={form.parte_utilizada} onChange={cambiarValor} onBlur={validarAlSalir} minLength={2} maxLength={250} placeholder="Hojas, raíz, flores..." />
              {errores.parte_utilizada && <small className="admin-error-text">{errores.parte_utilizada}</small>}
            </div>

            <div className={claseCampo("presentaciones")}>
              <label htmlFor="presentaciones">Presentaciones *</label>
              <input id="presentaciones" type="text" name="presentaciones" value={form.presentaciones} onChange={cambiarValor} onBlur={validarAlSalir} minLength={2} maxLength={300} placeholder="Infusión, cápsulas, pomada..." />
              {errores.presentaciones && <small className="admin-error-text">{errores.presentaciones}</small>}
            </div>
          </div>

          <div className="admin-form-grid">
            <div className={claseCampo("preparacion")}>
              <label htmlFor="preparacion">Preparación *</label>
              <textarea id="preparacion" name="preparacion" value={form.preparacion} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1500} />
              <small className="admin-muted">{form.preparacion.length}/1500</small>
              {errores.preparacion && <small className="admin-error-text">{errores.preparacion}</small>}
            </div>

            <div className={claseCampo("administracion")}>
              <label htmlFor="administracion">Administración *</label>
              <textarea id="administracion" name="administracion" value={form.administracion} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1500} />
              <small className="admin-muted">{form.administracion.length}/1500</small>
              {errores.administracion && <small className="admin-error-text">{errores.administracion}</small>}
            </div>
          </div>

          <div className={claseCampo("dosis")}>
            <label htmlFor="dosis">Dosis *</label>
            <textarea id="dosis" name="dosis" value={form.dosis} onChange={cambiarValor} onBlur={validarAlSalir} rows={3} minLength={3} maxLength={500} placeholder="Ejemplo: Una taza cada 8 horas durante máximo 3 días." />
            <small className="admin-muted">{form.dosis.length}/500</small>
            {errores.dosis && <small className="admin-error-text">{errores.dosis}</small>}
          </div>
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Seguridad</h2>

          <div className="admin-form-grid">
            <div className={claseCampo("contraindicaciones")}>
              <label htmlFor="contraindicaciones">Contraindicaciones *</label>
              <textarea id="contraindicaciones" name="contraindicaciones" value={form.contraindicaciones} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1500} />
              <small className="admin-muted">{form.contraindicaciones.length}/1500</small>
              {errores.contraindicaciones && <small className="admin-error-text">{errores.contraindicaciones}</small>}
            </div>

            <div className={claseCampo("efectos_secundarios")}>
              <label htmlFor="efectos_secundarios">Efectos secundarios *</label>
              <textarea id="efectos_secundarios" name="efectos_secundarios" value={form.efectos_secundarios} onChange={cambiarValor} onBlur={validarAlSalir} rows={4} minLength={5} maxLength={1500} />
              <small className="admin-muted">{form.efectos_secundarios.length}/1500</small>
              {errores.efectos_secundarios && <small className="admin-error-text">{errores.efectos_secundarios}</small>}
            </div>
          </div>

          <div className={claseCampo("interacciones")}>
            <label htmlFor="interacciones">Interacciones con medicamentos *</label>
            <textarea id="interacciones" name="interacciones" value={form.interacciones} onChange={cambiarValor} onBlur={validarAlSalir} rows={3} minLength={5} maxLength={1500} />
            <small className="admin-muted">{form.interacciones.length}/1500</small>
            {errores.interacciones && <small className="admin-error-text">{errores.interacciones}</small>}
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="embarazo_lactancia">Embarazo y lactancia *</label>
              <select id="embarazo_lactancia" name="embarazo_lactancia" value={form.embarazo_lactancia} onChange={cambiarValor}>
                <option value="permitido">Permitido</option>
                <option value="precaucion">Precaución</option>
                <option value="no_recomendado">No recomendado</option>
                <option value="consultar_medico">Consultar médico</option>
              </select>
            </div>

            <div className="admin-field">
              <label htmlFor="nivel_evidencia">Nivel de evidencia *</label>
              <select id="nivel_evidencia" name="nivel_evidencia" value={form.nivel_evidencia} onChange={cambiarValor}>
                <option value="tradicional">Tradicional</option>
                <option value="preliminar">Preliminar</option>
                <option value="moderada">Moderada</option>
                <option value="solida">Sólida</option>
              </select>
            </div>
          </div>
        </section>

        <section className={errores.sintomas ? "admin-dashboard-card admin-field-error" : "admin-dashboard-card"}>
          <h2 className="admin-section-title">Síntomas relacionados *</h2>
          <p className="admin-muted">Selecciona los síntomas para los que esta planta se utiliza tradicionalmente.</p>

          {Object.entries(sintomasAgrupados).map(([tipo, sintomasDelTipo]) => (
            <div key={tipo} style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ marginBottom: "0.75rem" }}>{tipo}</h3>
              <div className="admin-symptoms-grid">
                {sintomasDelTipo.map((sintoma) => {
                  const seleccionado = sintomasSeleccionados.includes(sintoma.id_sintoma);
                  return (
                    <button type="button" key={sintoma.id_sintoma} className={`admin-symptom-chip ${seleccionado ? "selected" : ""}`} onClick={() => toggleSintoma(sintoma.id_sintoma)} aria-pressed={seleccionado}>
                      {seleccionado && <Check size={15} />} {sintoma.nombre}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {errores.sintomas && <small className="admin-error-text">{errores.sintomas}</small>}
        </section>

        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">Imagen principal</h2>
          <div className="admin-upload-card">
            <div>
              <label className="admin-upload-label">Imagen de la planta</label>
              <p>Formatos: JPG, PNG o WEBP. Tamaño máximo: 3 MB.</p>
              <input id="imagenPlanta" type="file" accept="image/png,image/jpeg,image/webp" onChange={seleccionarImagen} hidden />

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <label htmlFor="imagenPlanta" className="admin-secondary-btn">
                  <ImagePlus size={18} /> Elegir imagen
                </label>
                {preview && (
                  <button type="button" className="admin-secondary-btn" onClick={quitarImagen}>
                    <X size={18} /> Quitar imagen
                  </button>
                )}
              </div>

              {imagen && <small className="admin-muted">Archivo: {imagen.name}</small>}
              {errores.imagen && <small className="admin-error-text">{errores.imagen}</small>}
            </div>

            <div className="admin-preview">
              {preview ? <img src={preview} alt="Vista previa de la planta" /> : <span>Sin imagen</span>}
            </div>
          </div>
        </section>

        <div className="admin-form-actions">
          <button type="button" className="admin-secondary-btn" onClick={() => navigate("/admin/plantas")} disabled={loading}>Cancelar</button>
          <button type="submit" className="admin-primary-btn" disabled={loading}>
            <Save size={18} /> {loading ? "Guardando..." : navigator.onLine ? "Guardar borrador" : "Guardar borrador offline"}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
