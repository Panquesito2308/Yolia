import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Database,
  RefreshCw,
  Wifi,
  WifiOff,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

import { API_URL } from "../../config/api";

import {
  obtenerToken,
  obtenerUsuarioSesion,
} from "../../utils/auth";

import {
  obtenerOperacionesUsuario,
  actualizarEstadoOperacion,
  eliminarOperacion,
  type OperacionOffline,
  type PlantaEnConflicto,
} from "../../services/offlineDB";

import {
  obtenerCategoriasOffline,
  obtenerSintomasOffline,
} from "../../services/catalogosOffline";

const etiquetas: Record<string, string> = {
  nombre_comun: "Nombre común", nombre_cientifico: "Nombre científico",
  familia_botanica: "Familia botánica", descripcion: "Descripción general",
  habitat: "Hábitat", distribucion_geografica: "Distribución geográfica",
  indicaciones: "Indicaciones", beneficios: "Beneficios", parte_utilizada: "Parte utilizada",
  preparacion: "Preparación", administracion: "Administración", dosis: "Dosis",
  contraindicaciones: "Contraindicaciones", efectos_secundarios: "Efectos secundarios",
  interacciones: "Interacciones", embarazo_lactancia: "Embarazo y lactancia",
  nivel_evidencia: "Nivel de evidencia", presentaciones: "Presentaciones",
  categorias: "Categorías medicinales", sintomas: "Síntomas",
};

const grupos = [
  { titulo: "Información básica", campos: ["nombre_comun", "nombre_cientifico", "familia_botanica", "descripcion", "habitat", "distribucion_geografica"] },
  { titulo: "Usos medicinales", campos: ["categorias", "sintomas", "indicaciones", "beneficios", "parte_utilizada", "preparacion", "administracion", "dosis", "presentaciones"] },
  { titulo: "Seguridad y evidencia", campos: ["contraindicaciones", "efectos_secundarios", "interacciones", "embarazo_lactancia", "nivel_evidencia"] },
];

type RespuestaSincronizacion = {
  codigo?: string;
  planta?: PlantaEnConflicto;
  mensaje?: string;
  id_planta?: number;
  id_operacion?: string;
  duplicado?: boolean;
  ya_sincronizada?: boolean;
};

type ResumenSincronizacion = {
  exitosas: number;
  fallidas: number;
  omitidas: number;
  conflictos: number;
};

class ConflictoPlanta extends Error {
  public planta: PlantaEnConflicto;

  constructor(planta: PlantaEnConflicto, mensaje: string) {
    super(mensaje);
    this.name = "ConflictoPlanta";
    this.planta = planta;
  }
}

const obtenerMensajeError = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error desconocido.";
};

const obtenerNombre = (
  operacion: OperacionOffline
): string => {
  const nombre = operacion.datos.nombre_comun;

  return typeof nombre === "string" && nombre.trim()
    ? nombre
    : "Registro sin nombre";
};

const formatearFecha = (fecha: number): string => {
  return new Date(fecha).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const obtenerEtiquetaEstado = (
  estado: OperacionOffline["estado"]
): string => {
  switch (estado) {
    case "pendiente":
      return "Pendiente";
    case "sincronizando":
      return "Sincronizando";
    case "error":
      return "Error";
    case "requiere_revision":
      return "Requiere revisión";
    default:
      return estado;
  }
};

const obtenerColorEstado = (
  estado: OperacionOffline["estado"]
): string => {
  switch (estado) {
    case "pendiente":
      return "#a16207";
    case "sincronizando":
      return "#2563eb";
    case "error":
      return "#dc2626";
    case "requiere_revision":
      return "#9333ea";
    default:
      return "#64748b";
  }
};

const obtenerIdUsuarioActual = (): string | null => {
  const usuario = obtenerUsuarioSesion();

  if (
    !usuario ||
    usuario.rol !== "admin" ||
    !usuario.id_usuario
  ) {
    return null;
  }

  return String(usuario.id_usuario);
};

const construirFormulario = (
  operacion: OperacionOffline
): FormData => {
  const formData = new FormData();

  // Identificador original de IndexedDB.
  // No generar otro UUID durante la sincronización.
  formData.append("id_operacion", operacion.id);

  for (const [clave, valor] of Object.entries(
    operacion.datos
  )) {
    // Las imágenes no forman parte del caché offline.
    if (
      clave === "imagen_principal" ||
      clave === "imagen" ||
      clave === "archivo"
    ) {
      continue;
    }

    if (valor === null || valor === undefined) {
      continue;
    }

    if (Array.isArray(valor)) {
      formData.append(clave, JSON.stringify(valor));
      continue;
    }

    if (
      typeof valor === "string" ||
      typeof valor === "number" ||
      typeof valor === "boolean"
    ) {
      formData.append(clave, String(valor));
    }
  }

  return formData;
};

const enviarPlantaAlServidor = async (
  operacion: OperacionOffline,
  token: string
): Promise<RespuestaSincronizacion> => {
  const formulario = construirFormulario(operacion);

  const respuesta = await fetch(
    `${API_URL.replace(/\/$/, "")}/api/admin/plantas`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formulario,
    }
  );

  let datos: RespuestaSincronizacion = {};

  try {
    datos = (await respuesta.json()) as RespuestaSincronizacion;
  } catch {
    throw new Error(
      `El servidor respondió con un formato inválido (HTTP ${respuesta.status}).`
    );
  }

  if (respuesta.status === 409 && datos.codigo === "PLANTA_DUPLICADA" &&
      datos.planta && Number.isSafeInteger(Number(datos.planta.id_planta)) &&
      Number(datos.planta.id_planta) > 0) {
    throw new ConflictoPlanta(datos.planta, datos.mensaje || "La especie ya existe.");
  }

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje ||
        `No se pudo sincronizar (HTTP ${respuesta.status}).`
    );
  }

  // La confirmación debe identificar la planta creada.
  if (
    !Number.isSafeInteger(Number(datos.id_planta)) ||
    Number(datos.id_planta) <= 0
  ) {
    throw new Error(
      "Railway no confirmó el identificador de la planta. La operación se conservará."
    );
  }

  // Evita confirmar una operación diferente.
  if (
    datos.id_operacion !== operacion.id
  ) {
    throw new Error(
      "La respuesta del servidor no coincide con la operación enviada."
    );
  }

  return datos;
};

export default function AdminSincronizacion() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Record<string, string>>({});
  const [sintomas, setSintomas] = useState<Record<string, string>>({});

  useEffect(() => {
    let activo = true;
    const cargarCatalogos = async () => {
      const [c, t] = await Promise.allSettled([
        obtenerCategoriasOffline(), obtenerSintomasOffline(),
      ]);
      if (!activo) return;
      if (c.status === "fulfilled") setCategorias(Object.fromEntries(c.value.map(x => [String(x.id_categoria), x.nombre])));
      if (t.status === "fulfilled") setSintomas(Object.fromEntries(t.value.map(x => [String(x.id_sintoma), x.nombre])));
    };
    void cargarCatalogos();
    return () => { activo = false; };
  }, []);

  const mostrarValor = (campo: string, valor: unknown): string => {
    if (valor == null || valor === "") return "Sin información";
    if (Array.isArray(valor)) {
      const mapa = campo === "categorias" ? categorias : campo === "sintomas" ? sintomas : null;
      return valor.map(id => mapa ? (mapa[String(id)] ?? `ID ${String(id)} (sin nombre en caché)`) : String(id)).join(", ") || "Sin información";
    }
    return String(valor);
  };

  const [operaciones, setOperaciones] = useState<
    OperacionOffline[]
  >([]);

  const [cargando, setCargando] = useState(true);
  const [sincronizando, setSincronizando] =
    useState(false);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [conectado, setConectado] = useState(
    navigator.onLine
  );

  const [resumen, setResumen] =
    useState<ResumenSincronizacion | null>(null);

  // Evita ejecutar dos sincronizaciones simultáneas
  // desde la misma pantalla.
  const bloqueoSincronizacion = useRef(false);

  const cargarOperaciones = useCallback(async () => {
    const usuarioId = obtenerIdUsuarioActual();

    if (!usuarioId) {
      setError(
        "Necesitas iniciar sesión como administrador."
      );
      setOperaciones([]);
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");

      const registros = await obtenerOperacionesUsuario(
        usuarioId
      );

      setOperaciones(registros);
    } catch (err) {
      console.error(
        "Error al leer IndexedDB:",
        err
      );

      setError(
        "No se pudieron cargar las operaciones locales."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarOperaciones();
  }, [cargarOperaciones]);

  useEffect(() => {
    const alConectar = () => setConectado(true);
    const alDesconectar = () => setConectado(false);

    window.addEventListener("online", alConectar);
    window.addEventListener("offline", alDesconectar);

    return () => {
      window.removeEventListener(
        "online",
        alConectar
      );
      window.removeEventListener(
        "offline",
        alDesconectar
      );
    };
  }, []);

  const pendientes = operaciones.filter(
    (operacion) => operacion.estado === "pendiente"
  ).length;

  const conError = operaciones.filter(
    (operacion) => operacion.estado === "error"
  ).length;

  const enProceso = operaciones.filter(
    (operacion) =>
      operacion.estado === "sincronizando"
  ).length;

  const requierenRevision = operaciones.filter(
    (operacion) =>
      operacion.estado === "requiere_revision"
  ).length;

  const disponibles = operaciones.filter(
    (operacion) =>
      operacion.tipo === "CREAR_PLANTA" &&
      (
        operacion.estado === "pendiente" ||
        operacion.estado === "error" ||
        operacion.estado === "sincronizando"
      )
  ).length;

  const sincronizarAhora = async () => {
    if (bloqueoSincronizacion.current) {
      return;
    }

    bloqueoSincronizacion.current = true;
    setSincronizando(true);
    setError("");
    setMensaje("");
    setResumen(null);

    const resultado: ResumenSincronizacion = {
      exitosas: 0,
      fallidas: 0,
      omitidas: 0,
      conflictos: 0,
    };

    try {
      if (!navigator.onLine) {
        throw new Error(
          "No tienes conexión a Internet. Tus datos siguen guardados."
        );
      }

      const usuarioId = obtenerIdUsuarioActual();
      const token = obtenerToken();

      if (!usuarioId || !token) {
        throw new Error(
          "Tu sesión no está disponible. Inicia sesión nuevamente."
        );
      }

      // Leer nuevamente desde IndexedDB para evitar
      // utilizar una lista desactualizada.
      const registros = await obtenerOperacionesUsuario(
        usuarioId
      );

      const operacionesParaEnviar = registros
        .filter(
          (operacion) =>
            operacion.estado === "pendiente" ||
            operacion.estado === "error" ||
            operacion.estado === "sincronizando"
        )
        .sort(
          (a, b) =>
            a.fechaCreacion - b.fechaCreacion
        );

      if (operacionesParaEnviar.length === 0) {
        setMensaje(
          "No hay operaciones disponibles para sincronizar."
        );
        return;
      }

      for (const operacion of operacionesParaEnviar) {
        // No se han implementado los endpoints de
        // aprobación y rechazo offline.
        if (operacion.tipo !== "CREAR_PLANTA") {
          resultado.omitidas++;
          continue;
        }

        if (!navigator.onLine) {
          setError(
            "Se perdió la conexión. Las operaciones restantes permanecen guardadas."
          );
          break;
        }

        // Comprobar que el administrador no haya
        // cambiado de sesión durante el proceso.
        if (
          obtenerIdUsuarioActual() !== usuarioId ||
          obtenerToken() !== token
        ) {
          setError(
            "La sesión cambió. Se detuvo la sincronización."
          );
          break;
        }

        try {
          await actualizarEstadoOperacion(
            operacion.id,
            usuarioId,
            "sincronizando"
          );

          await cargarOperaciones();

          const respuesta =
            await enviarPlantaAlServidor(
              operacion,
              token
            );

          console.info(
            "Planta sincronizada:",
            respuesta.id_planta
          );

          // Solo eliminar después de confirmar
          // id_planta e id_operacion.
          await eliminarOperacion(
            operacion.id,
            usuarioId
          );

          resultado.exitosas++;
        } catch (err) {
          if (err instanceof ConflictoPlanta) {
            await actualizarEstadoOperacion(operacion.id, usuarioId,
              "requiere_revision", err.message, err.planta);
            resultado.conflictos++;
            await cargarOperaciones();
            continue;
          }
          const mensajeError =
            obtenerMensajeError(err);

          console.error(
            `Error sincronizando ${operacion.id}:`,
            err
          );

          // Si no se pudo confirmar el resultado,
          // conservar el UUID para un reintento seguro.
          try {
            await actualizarEstadoOperacion(
              operacion.id,
              usuarioId,
              "error",
              mensajeError
            );
          } catch (errorLocal) {
            console.error(
              "No se pudo actualizar el estado local:",
              errorLocal
            );
          }

          resultado.fallidas++;

          // Detener si la autenticación falló.
          if (
            mensajeError.includes("401") ||
            mensajeError.includes("403") ||
            mensajeError.includes("sesión")
          ) {
            setError(
              "La sesión no está autorizada. Revisa tu acceso antes de reintentar."
            );
            break;
          }
        }

        await cargarOperaciones();
      }

      setResumen(resultado);
      if (resultado.conflictos > 0) {
        setMensaje(`${resultado.conflictos} conflicto(s) de duplicidad. Los datos siguen guardados para revisión manual.`);
      }

      if (
        resultado.exitosas > 0 &&
        resultado.fallidas === 0 && resultado.conflictos === 0
      ) {
        setMensaje(
          `${resultado.exitosas} operación(es) sincronizada(s) correctamente con Railway.`
        );
      } else if (resultado.fallidas > 0) {
        setError(
          `${resultado.fallidas} operación(es) no pudieron sincronizarse. Sus datos permanecen guardados.`
        );
      } else if (
        resultado.exitosas === 0 &&
        resultado.omitidas > 0
      ) {
        setMensaje(
          "Las operaciones de aprobación y rechazo todavía no tienen sincronización habilitada."
        );
      }
    } catch (err) {
      setError(obtenerMensajeError(err));
    } finally {
      try {
        await cargarOperaciones();
      } finally {
        bloqueoSincronizacion.current = false;
        setSincronizando(false);
      }
    }
  };

  const resolverConflicto = async (operacion: OperacionOffline) => {
    const usuarioId = obtenerIdUsuarioActual();
    if (!usuarioId || operacion.usuarioId !== usuarioId || !operacion.plantaExistente) return;
    const confirmacion = await Swal.fire({
      title: "¿Marcar conflicto como resuelto?",
      text: "Confirma únicamente si ya incorporaste los datos necesarios en la ficha existente o decidiste descartarlos. Se eliminará la copia local.",
      icon: "warning", showCancelButton: true,
      confirmButtonText: "Sí, eliminar copia local", cancelButtonText: "Cancelar",
    });
    if (!confirmacion.isConfirmed || obtenerIdUsuarioActual() !== usuarioId) return;
    try {
      await eliminarOperacion(operacion.id, usuarioId);
      await cargarOperaciones();
    } catch (err) { setError(obtenerMensajeError(err)); }
  };

  return (
    <AdminLayout>
      <section className="admin-dashboard-header">
        <div>
          <span className="admin-page-kicker">
            ALMACENAMIENTO LOCAL
          </span>

          <h1>Sincronización offline</h1>

          <p>
            Administra los registros guardados sin
            conexión y sincronízalos con Railway
            cuando tengas Internet.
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

      <section className="admin-dashboard-card">
        <h2 className="admin-section-title">
          <Database size={20} />
          Operaciones almacenadas
        </h2>

        <p className="admin-muted">
          Los registros permanecen en IndexedDB
          hasta que el servidor confirma su recepción.
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
            marginTop: "1rem",
          }}
        >
          <div>
            <strong>{operaciones.length}</strong>
            <p className="admin-muted">
              Operaciones locales
            </p>
          </div>

          <div>
            <strong>{pendientes}</strong>
            <p className="admin-muted">
              Pendientes
            </p>
          </div>

          <div>
            <strong>{conError}</strong>
            <p className="admin-muted">
              Con error
            </p>
          </div>

          <div>
            <strong>{enProceso}</strong>
            <p className="admin-muted">
              En proceso
            </p>
          </div>

          <div>
            <strong>{requierenRevision}</strong>
            <p className="admin-muted">
              Requieren revisión
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            flexWrap: "wrap",
            marginTop: "1.5rem",
          }}
        >
          {conectado ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                color: "#15803d",
              }}
            >
              <Wifi size={18} />
              Conexión disponible
            </span>
          ) : (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                color: "#dc2626",
              }}
            >
              <WifiOff size={18} />
              Sin conexión
            </span>
          )}

          <button
            type="button"
            className="admin-secondary-btn"
            onClick={() => void cargarOperaciones()}
            disabled={cargando || sincronizando}
          >
            <RefreshCw size={17} />
            Actualizar
          </button>

          <button
            type="button"
            className="admin-primary-btn"
            onClick={() => void sincronizarAhora()}
            disabled={
              !conectado ||
              sincronizando ||
              cargando ||
              disponibles === 0
            }
          >
            {sincronizando ? (
              <>
                <LoaderCircle size={18} />
                Sincronizando...
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                Sincronizar ahora
              </>
            )}
          </button>
        </div>
      </section>

      {mensaje && (
        <section
          className="admin-dashboard-card"
          role="status"
        >
          <p
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "#15803d",
            }}
          >
            <CheckCircle2 size={20} />
            {mensaje}
          </p>
        </section>
      )}

      {error && (
        <section className="admin-dashboard-card">
          <p
            role="alert"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              color: "#dc2626",
            }}
          >
            <AlertCircle size={20} />
            {error}
          </p>
        </section>
      )}

      {resumen && (
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            Resultado de sincronización
          </h2>

          <p>
            <strong>Sincronizadas:</strong>{" "}
            {resumen.exitosas}
          </p>

          <p>
            <strong>Fallidas:</strong>{" "}
            {resumen.fallidas}
          </p>

          <p>
            <strong>Conflictos:</strong> {resumen.conflictos}
          </p>
          <p>
            <strong>Omitidas:</strong>{" "}
            {resumen.omitidas}
          </p>
        </section>
      )}

      {cargando ? (
        <section className="admin-dashboard-card">
          <p className="admin-muted">
            Cargando operaciones...
          </p>
        </section>
      ) : operaciones.length === 0 ? (
        <section className="admin-dashboard-card">
          <p className="admin-muted">
            No tienes operaciones offline pendientes.
          </p>
        </section>
      ) : (
        <section className="admin-dashboard-card">
          <h2 className="admin-section-title">
            Registros almacenados
          </h2>

          <div
            style={{
              display: "grid",
              gap: "1rem",
            }}
          >
            {operaciones.map((operacion) => (
              <article
                key={operacion.id}
                style={{
                  padding: "1rem",
                  border: "1px solid #e3ebe5",
                  borderRadius: "14px",
                }}
              >
                <h3>
                  {obtenerNombre(operacion)}
                </h3>

                <p className="admin-muted">
                  <Clock3 size={15} />
                  {" "}
                  {formatearFecha(
                    operacion.fechaCreacion
                  )}
                </p>

                <p>
                  <strong>Tipo:</strong>{" "}
                  {operacion.tipo}
                </p>

                <p>
                  <strong>Estado:</strong>{" "}
                  <span
                    style={{
                      color: obtenerColorEstado(
                        operacion.estado
                      ),
                      fontWeight: 600,
                    }}
                  >
                    {obtenerEtiquetaEstado(
                      operacion.estado
                    )}
                  </span>
                </p>

                <p
                  className="admin-muted"
                  style={{
                    overflowWrap: "anywhere",
                    fontSize: "0.8rem",
                  }}
                >
                  <strong>ID:</strong>{" "}
                  {operacion.id}
                </p>

                {operacion.estado === "requiere_revision" && operacion.plantaExistente && (
                  <div style={{ display: "grid", gap: "0.75rem", margin: "1rem 0" }}>
                    <p><strong>Planta existente:</strong> {operacion.plantaExistente.nombre_comun} ({operacion.plantaExistente.nombre_cientifico})</p>
                    <details style={{ border: "1px solid #e3ebe5", borderRadius: 12, padding: "1rem" }}>
                      <summary style={{ cursor: "pointer", fontWeight: 600 }}>Ver datos capturados offline</summary>
                      {[...grupos, { titulo: "Otros datos", campos: Object.keys(operacion.datos).filter(campo => !grupos.some(g => g.campos.includes(campo))) }].map(grupo => {
                        const campos = grupo.campos.filter(campo => Object.prototype.hasOwnProperty.call(operacion.datos, campo));
                        if (!campos.length) return null;
                        return (
                          <section key={grupo.titulo} style={{ marginTop: "1rem" }}>
                            <h4 style={{ color: "#345442", marginBottom: "0.5rem" }}>{grupo.titulo}</h4>
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))", gap: "0.65rem" }}>
                              {campos.map(campo => (
                                <div key={campo} style={{ background: "#f5f7f4", borderRadius: 8, padding: "0.75rem", overflowWrap: "anywhere" }}>
                                  <strong>{etiquetas[campo] ?? campo.replace(/_/g, " ")}</strong>
                                  <p style={{ margin: "0.3rem 0 0", whiteSpace: "pre-wrap" }}>{mostrarValor(campo, operacion.datos[campo])}</p>
                                </div>
                              ))}
                            </div>
                          </section>
                        );
                      })}
                    </details>
                    <button type="button" className="admin-primary-btn"
                      disabled={!conectado || sincronizando}
                      onClick={() => navigate(`/admin/plantas/editar/${operacion.plantaExistente!.id_planta}`)}>
                      Complementar información
                    </button>
                    <button type="button" className="admin-secondary-btn"
                      disabled={sincronizando}
                      onClick={() => void resolverConflicto(operacion)}>
                      Marcar como resuelto
                    </button>
                    <p className="admin-muted">Los datos no se fusionan automáticamente. Si un nombre no está disponible en el catálogo local, se muestra su ID. Regresa aquí después de guardar la ficha.</p>
                  </div>
                )}
                {operacion.ultimoError && (
                  <p
                    role="alert"
                    style={{ color: "#dc2626" }}
                  >
                    {operacion.ultimoError}
                  </p>
                )}

                <p className="admin-muted">
                  <Database size={15} />
                  {" "}
                  Almacenado en este dispositivo
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="admin-dashboard-card">
        <p className="admin-muted">
          La sincronización envía los borradores de
          plantas al servidor. Los registros se eliminan al recibir una confirmación válida del servidor o al resolver manualmente un conflicto.
          Las imágenes no se almacenan offline.
        </p>
      </section>
    </AdminLayout>
  );
}
