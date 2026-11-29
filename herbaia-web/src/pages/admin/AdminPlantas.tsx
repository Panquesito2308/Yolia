import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { openDB, type DBSchema } from "idb";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileText,
  Leaf,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
  WifiOff,
  Wifi,
} from "lucide-react";

import AdminLayout from "../../layouts/AdminLayout";
import "../../styles/admin.css";

import { obtenerToken, obtenerUsuarioSesion } from "../../utils/auth";
import { API_URL } from "../../config/api";

type EstadoRevision =
  | "borrador"
  | "pendiente_revision"
  | "aprobada"
  | "rechazada";

type FiltroEstado =
  | "todas"
  | EstadoRevision;

type CategoriaPlanta = {
  id_categoria: number;
  nombre: string;
  descripcion?: string | null;
};

type PlantaAdmin = {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria: string | null;
  categorias?: CategoriaPlanta[];
  imagen_principal: string | null;
  estado_revision: EstadoRevision;
  fecha_aprobacion: string | null;
};

type RespuestaError = {
  mensaje?: string;
  message?: string;
};

// Copia local del catálogo por administrador. Solo datos, nunca imágenes.
interface CatalogoOfflineDB extends DBSchema {
  catalogos: {
    key: string;
    value: {
      usuarioId: string;
      plantas: PlantaAdmin[];
      guardadoEn: number;
    };
  };
}

const catalogoDB = openDB<CatalogoOfflineDB>(
  "yolia-admin-plantas-cache",
  1,
  {
    upgrade(db) {
      if (!db.objectStoreNames.contains("catalogos")) {
        db.createObjectStore("catalogos", { keyPath: "usuarioId" });
      }
    },
  }
);

async function guardarCatalogo(usuarioId: string, plantas: PlantaAdmin[]) {
  const db = await catalogoDB;
  await db.put("catalogos", {
    usuarioId,
    plantas: plantas.slice(0, 100).map((planta) => ({
      ...planta,
      imagen_principal: null,
    })),
    guardadoEn: Date.now(),
  });
}

async function leerCatalogo(usuarioId: string): Promise<PlantaAdmin[]> {
  const db = await catalogoDB;
  const registro = await db.get("catalogos", usuarioId);
  return registro?.plantas ?? [];
}

// Imagen local incrustada en el código; no requiere Internet ni se guarda en IndexedDB.
const IMAGEN_SIN_FOTO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><rect width="800" height="520" fill="#d9ddda"/><text x="400" y="275" font-family="Arial,sans-serif" font-size="55" fill="#888f8b" text-anchor="middle">Sin imagen</text></svg>'
)}`;

const nombresEstado: Record<
  EstadoRevision,
  string
> = {
  borrador: "Borrador",
  pendiente_revision:
    "Pendiente de revisión",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

const opcionesFiltro: Array<{
  valor: FiltroEstado;
  texto: string;
}> = [
  {
    valor: "todas",
    texto: "Todas",
  },
  {
    valor: "borrador",
    texto: "Borradores",
  },
  {
    valor: "pendiente_revision",
    texto: "Pendientes",
  },
  {
    valor: "aprobada",
    texto: "Aprobadas",
  },
  {
    valor: "rechazada",
    texto: "Rechazadas",
  },
];

async function leerRespuesta<T>(
  respuesta: Response
): Promise<T> {
  try {
    return (await respuesta.json()) as T;
  } catch {
    return {} as T;
  }
}

function obtenerMensajeError(
  data: RespuestaError,
  mensajePredeterminado: string
): string {
  return (
    data.mensaje ||
    data.message ||
    mensajePredeterminado
  );
}

function normalizarTexto(
  texto: string
): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function AdminPlantas() {
  const navigate = useNavigate();
  const token = obtenerToken();
  const usuarioId = String(obtenerUsuarioSesion()?.id_usuario ?? "");
  const [modoOffline, setModoOffline] = useState(!navigator.onLine);

  const [plantas, setPlantas] = useState<
    PlantaAdmin[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [busqueda, setBusqueda] =
    useState("");

  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>("todas");

  const cargarPlantas = useCallback(async (): Promise<void> => {
    if (!token || !usuarioId) {
      navigate("/login", { replace: true });
      return;
    }

    setLoading(true);
    setError("");

    // Mostrar el catálogo local de inmediato si el navegador está sin conexión.
    if (!navigator.onLine) {
      try {
        const locales = await leerCatalogo(usuarioId);
        setPlantas(locales);
        setModoOffline(true);
        if (locales.length === 0) {
          setError("No hay plantas guardadas en este dispositivo. Conéctate a Internet y abre el catálogo una vez para almacenarlo.");
        }
      } catch {
        setError("No se pudo abrir el catálogo local.");
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const respuesta = await fetch(`${API_URL}/api/admin/plantas`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await leerRespuesta<PlantaAdmin[] & RespuestaError>(respuesta);

      if (respuesta.status === 401 || respuesta.status === 403) {
        throw new Error("La sesión no está autorizada. Inicia sesión nuevamente.");
      }
      if (!respuesta.ok) {
        throw new Error(obtenerMensajeError(data, "No se pudieron cargar las plantas."));
      }
      if (!Array.isArray(data)) {
        throw new Error("El servidor devolvió un catálogo no válido.");
      }

      setPlantas(data);
      setModoOffline(false);
      try {
        await guardarCatalogo(usuarioId, data);
      } catch (errorCache) {
        console.warn("No se pudo actualizar IndexedDB:", errorCache);
      }
    } catch (errorCapturado: unknown) {
      const mensaje = errorCapturado instanceof Error
        ? errorCapturado.message
        : "No se pudieron cargar las plantas.";
      // Una sesión rechazada no debe permitir recuperar datos privados en caché.
      if (mensaje.startsWith("La sesión no está autorizada")) {
        setPlantas([]);
        setError(mensaje);
      } else {
        try {
          const locales = await leerCatalogo(usuarioId);
          if (locales.length > 0) {
            setPlantas(locales);
            setModoOffline(true);
            setError("");
          } else {
            setPlantas([]);
            setError(mensaje);
          }
        } catch {
          setPlantas([]);
          setError(mensaje);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, token, usuarioId]);

  useEffect(() => {
    void cargarPlantas();
  }, [cargarPlantas]);

  useEffect(() => {
    const alVolver = () => { void cargarPlantas(); };
    const alDesconectar = () => setModoOffline(true);
    window.addEventListener("online", alVolver);
    window.addEventListener("offline", alDesconectar);
    return () => {
      window.removeEventListener("online", alVolver);
      window.removeEventListener("offline", alDesconectar);
    };
  }, [cargarPlantas]);

  const obtenerImagen = (
    imagen: string | null
  ): string => {
    if (!imagen) {
      return IMAGEN_SIN_FOTO;
    }

    if (
      imagen.startsWith("http://") ||
      imagen.startsWith("https://") ||
      imagen.startsWith("data:") ||
      imagen.startsWith("blob:")
    ) {
      return imagen;
    }

    const nombreLimpio = imagen
      .replace(/^\/+/, "")
      .replace(/^uploads\//, "");

    return `${API_URL}/uploads/${nombreLimpio}`;
  };

  const obtenerCategorias = (
    planta: PlantaAdmin
  ): string[] => {
    if (
      Array.isArray(planta.categorias) &&
      planta.categorias.length > 0
    ) {
      return planta.categorias
        .map(
          (categoria) =>
            categoria.nombre?.trim()
        )
        .filter(
          (nombre): nombre is string =>
            Boolean(nombre)
        );
    }

    if (planta.categoria?.trim()) {
      return [planta.categoria.trim()];
    }

    return ["Sin categoría"];
  };

  const mostrarToast = (
    icono:
      | "success"
      | "error"
      | "info"
      | "warning",
    mensaje: string
  ): void => {
    void Swal.fire({
      toast: true,
      position: "top-end",
      icon: icono,
      title: mensaje,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
      background: "#ffffff",
      color: "#173f32",
      didOpen: (toast) => {
        toast.addEventListener(
          "mouseenter",
          Swal.stopTimer
        );

        toast.addEventListener(
          "mouseleave",
          Swal.resumeTimer
        );
      },
    });
  };

  const eliminarPlanta = async (
    planta: PlantaAdmin
  ): Promise<void> => {
    if (modoOffline) {
      mostrarToast("warning", "Necesitas conexión para realizar esta acción.");
      return;
    }
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const resultado = await Swal.fire({
      title: "¿Eliminar planta?",
      html: `Se eliminará <strong>${planta.nombre_comun}</strong> del sistema.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#b85c50",
      cancelButtonColor: "#4c5f4e",
      reverseButtons: true,
      focusCancel: true,
    });

    if (!resultado.isConfirmed) {
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/api/admin/plantas/${planta.id_planta}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data =
        await leerRespuesta<
          RespuestaError
        >(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          obtenerMensajeError(
            data,
            "No se pudo eliminar la planta."
          )
        );
      }

      setPlantas(
        (plantasActuales) =>
          plantasActuales.filter(
            (item) =>
              item.id_planta !==
              planta.id_planta
          )
      );

      mostrarToast(
        "success",
        "Planta eliminada correctamente"
      );
      void cargarPlantas();
    } catch (errorCapturado: unknown) {
      const mensaje =
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo eliminar la planta.";

      await Swal.fire({
        title: "No se pudo eliminar",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  const enviarRevision = async (
    planta: PlantaAdmin
  ): Promise<void> => {
    if (modoOffline) {
      mostrarToast("warning", "Necesitas conexión para realizar esta acción.");
      return;
    }
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const resultado = await Swal.fire({
      title: "¿Enviar a revisión?",
      html: `<strong>${planta.nombre_comun}</strong> pasará a estado pendiente de revisión.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, enviar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#355f4d",
      cancelButtonColor: "#7f8984",
      reverseButtons: true,
    });

    if (!resultado.isConfirmed) {
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_URL}/api/admin/plantas/${planta.id_planta}/enviar-revision`,
        {
          method: "PUT",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data =
        await leerRespuesta<
          RespuestaError
        >(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          obtenerMensajeError(
            data,
            "No se pudo enviar la planta a revisión."
          )
        );
      }

      setPlantas(
        (plantasActuales) =>
          plantasActuales.map((item) =>
            item.id_planta ===
            planta.id_planta
              ? {
                  ...item,
                  estado_revision:
                    "pendiente_revision",
                }
              : item
          )
      );

      mostrarToast(
        "success",
        "Planta enviada a revisión"
      );
      void cargarPlantas();
    } catch (errorCapturado: unknown) {
      const mensaje =
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo enviar la planta a revisión.";

      await Swal.fire({
        title: "No se pudo enviar",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "#b85c50",
      });
    }
  };

  const puedeEnviarRevision = (
    estado: EstadoRevision
  ): boolean => {
    return (
      estado === "borrador" ||
      estado === "rechazada"
    );
  };

  const conteos = useMemo(() => {
    return plantas.reduce(
      (resultado, planta) => {
        resultado.total += 1;
        resultado[
          planta.estado_revision
        ] += 1;

        return resultado;
      },
      {
        total: 0,
        borrador: 0,
        pendiente_revision: 0,
        aprobada: 0,
        rechazada: 0,
      }
    );
  }, [plantas]);

  const plantasFiltradas = useMemo(() => {
    const termino =
      normalizarTexto(busqueda);

    return plantas.filter((planta) => {
      const coincideEstado =
        filtroEstado === "todas" ||
        planta.estado_revision ===
          filtroEstado;

      if (!coincideEstado) {
        return false;
      }

      if (!termino) {
        return true;
      }

      const categorias =
        obtenerCategorias(planta).join(" ");

      const contenido =
        normalizarTexto(
          [
            planta.nombre_comun,
            planta.nombre_cientifico,
            categorias,
          ].join(" ")
        );

      return contenido.includes(termino);
    });
  }, [
    busqueda,
    filtroEstado,
    plantas,
  ]);

  const limpiarFiltros = (): void => {
    setBusqueda("");
    setFiltroEstado("todas");
  };

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    filtroEstado !== "todas";

  return (
    <AdminLayout>
      <div className="yolia-plants-page">
        <section className="yolia-page-header">
          <div>
            <span className="yolia-page-kicker">
              <Leaf size={14} />
              Gestión de contenido
            </span>

            <h1>Plantas medicinales</h1>

            <p>
              Administra las plantas, sus
              categorías y su proceso de
              validación científica.
            </p>
          </div>

          <div className="yolia-page-header-actions">
            <button
              type="button"
              className="yolia-outline-button"
              disabled={loading}
              onClick={() => {
                void cargarPlantas();
              }}
            >
              <RefreshCw
                size={17}
                className={
                  loading
                    ? "admin-spin"
                    : ""
                }
              />

              {loading
                ? "Actualizando"
                : "Actualizar"}
            </button>

            <button
              type="button"
              className="yolia-primary-action"
              onClick={() =>
                navigate(
                  "/admin/plantas/nueva"
                )
              }
            >
              <Plus size={18} />
              Nueva planta
            </button>
          </div>
        </section>

        {modoOffline && (
          <div role="status" style={{
            padding: "12px 16px", marginBottom: 18, borderRadius: 12,
            background: "#fff6df", color: "#76531b", display: "flex",
            alignItems: "center", gap: 10, fontWeight: 600,
          }}>
            <WifiOff size={19} />
            Mostrando plantas guardadas en este dispositivo. La edición y revisión requieren Internet.
          </div>
        )}
        {!modoOffline && !loading && !error && (
          <div role="status" style={{
            display: "flex", alignItems: "center", gap: 7,
            color: "#35654c", fontSize: 13, marginBottom: 12,
          }}>
            <Wifi size={16} /> Catálogo actualizado y disponible sin conexión (solo datos).
          </div>
        )}
        <section className="yolia-plants-summary">
          <SummaryCard
            icon={<Leaf size={20} />}
            label="Total"
            value={conteos.total}
            variant="total"
          />

          <SummaryCard
            icon={
              <CheckCircle2 size={20} />
            }
            label="Aprobadas"
            value={conteos.aprobada}
            variant="approved"
          />

          <SummaryCard
            icon={<Clock3 size={20} />}
            label="Pendientes"
            value={
              conteos.pendiente_revision
            }
            variant="pending"
          />

          <SummaryCard
            icon={<FileText size={20} />}
            label="Borradores"
            value={conteos.borrador}
            variant="draft"
          />

          <SummaryCard
            icon={<XCircle size={20} />}
            label="Rechazadas"
            value={conteos.rechazada}
            variant="rejected"
          />
        </section>

        <section className="yolia-plants-toolbar">
          <div className="yolia-search-field">
            <Search size={18} />

            <input
              type="search"
              value={busqueda}
              placeholder="Buscar por nombre, científico o categoría..."
              aria-label="Buscar plantas"
              onChange={(evento) =>
                setBusqueda(
                  evento.target.value
                )
              }
            />

            {busqueda && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() =>
                  setBusqueda("")
                }
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="yolia-state-filters">
            <span className="yolia-filter-label">
              <SlidersHorizontal
                size={15}
              />
              Estado
            </span>

            <div className="yolia-filter-buttons">
              {opcionesFiltro.map(
                (opcion) => (
                  <button
                    key={opcion.valor}
                    type="button"
                    className={
                      filtroEstado ===
                      opcion.valor
                        ? "active"
                        : ""
                    }
                    onClick={() =>
                      setFiltroEstado(
                        opcion.valor
                      )
                    }
                  >
                    {opcion.texto}
                  </button>
                )
              )}
            </div>
          </div>
        </section>

        <section className="yolia-plants-results">
          <div className="yolia-results-heading">
            <div>
              <h2>Catálogo administrativo</h2>

              <p>
                {plantasFiltradas.length}{" "}
                {plantasFiltradas.length ===
                1
                  ? "planta encontrada"
                  : "plantas encontradas"}
              </p>
            </div>

            {hayFiltrosActivos && (
              <button
                type="button"
                className="yolia-clear-filters"
                onClick={limpiarFiltros}
              >
                <X size={15} />
                Limpiar filtros
              </button>
            )}
          </div>

          {loading ? (
            <PlantsSkeleton />
          ) : error ? (
            <div className="yolia-plants-feedback">
              <div className="yolia-plants-feedback-icon error">
                <AlertCircle size={29} />
              </div>

              <h3>
                No se pudieron cargar las
                plantas
              </h3>

              <p>{error}</p>

              <button
                type="button"
                className="yolia-primary-action"
                onClick={() => {
                  void cargarPlantas();
                }}
              >
                <RefreshCw size={17} />
                Intentar nuevamente
              </button>
            </div>
          ) : plantas.length === 0 ? (
            <div className="yolia-plants-feedback">
              <div className="yolia-plants-feedback-icon">
                <Leaf size={29} />
              </div>

              <h3>
                Aún no hay plantas registradas
              </h3>

              <p>
                Registra la primera planta
                medicinal para comenzar a
                construir el catálogo.
              </p>

              <button
                type="button"
                className="yolia-primary-action"
                onClick={() =>
                  navigate(
                    "/admin/plantas/nueva"
                  )
                }
              >
                <Plus size={17} />
                Registrar planta
              </button>
            </div>
          ) : plantasFiltradas.length ===
            0 ? (
            <div className="yolia-plants-feedback">
              <div className="yolia-plants-feedback-icon">
                <Search size={29} />
              </div>

              <h3>
                No encontramos coincidencias
              </h3>

              <p>
                Prueba con otro nombre o
                selecciona un estado diferente.
              </p>

              <button
                type="button"
                className="yolia-outline-button"
                onClick={limpiarFiltros}
              >
                <X size={16} />
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="yolia-plants-grid">
              {plantasFiltradas.map(
                (planta) => (
                  <PlantCard
                    key={planta.id_planta}
                    planta={planta}
                    categorias={obtenerCategorias(
                      planta
                    )}
                    imagen={obtenerImagen(
                      modoOffline ? null : planta.imagen_principal
                    )}
                    puedeEnviar={!modoOffline && puedeEnviarRevision(
                      planta.estado_revision
                    )}
                    soloLectura={modoOffline}
                    onEdit={() =>
                      navigate(
                        `/admin/plantas/editar/${planta.id_planta}`
                      )
                    }
                    onSend={() => {
                      void enviarRevision(
                        planta
                      );
                    }}
                    onDelete={() => {
                      void eliminarPlanta(
                        planta
                      );
                    }}
                  />
                )
              )}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}

type SummaryCardProps = {
  icon: React.ReactNode;
  label: string;
  value: number;
  variant:
    | "total"
    | "approved"
    | "pending"
    | "draft"
    | "rejected";
};

function SummaryCard({
  icon,
  label,
  value,
  variant,
}: SummaryCardProps) {
  return (
    <article
      className={`yolia-plant-summary-card ${variant}`}
    >
      <div>{icon}</div>

      <span>{label}</span>

      <strong>{value}</strong>
    </article>
  );
}

type PlantCardProps = {
  planta: PlantaAdmin;
  categorias: string[];
  imagen: string;
  puedeEnviar: boolean;
  soloLectura: boolean;
  onEdit: () => void;
  onSend: () => void;
  onDelete: () => void;
};

function PlantCard({
  planta,
  categorias,
  imagen,
  puedeEnviar,
  soloLectura,
  onEdit,
  onSend,
  onDelete,
}: PlantCardProps) {
  return (
    <article className="yolia-plant-card">
      <div className="yolia-plant-image-wrapper">
        <img
          src={imagen}
          alt={planta.nombre_comun}
          loading="lazy"
          onError={(evento) => {
            evento.currentTarget.onerror =
              null;

            evento.currentTarget.src =
              IMAGEN_SIN_FOTO;
          }}
        />

        <span
          className={`yolia-plant-status ${planta.estado_revision}`}
        >
          {
            nombresEstado[
              planta.estado_revision
            ]
          }
        </span>
      </div>

      <div className="yolia-plant-card-content">
        <div className="yolia-plant-name">
          <h3>{planta.nombre_comun}</h3>

          <p>
            {planta.nombre_cientifico ||
              "Sin nombre científico"}
          </p>
        </div>

        <div className="yolia-plant-categories">
          {categorias
            .slice(0, 3)
            .map((categoria) => (
              <span key={categoria}>
                {categoria}
              </span>
            ))}

          {categorias.length > 3 && (
            <span>
              +{categorias.length - 3}
            </span>
          )}
        </div>

        <div className="yolia-plant-card-footer">
          <button
            type="button"
            className="yolia-card-edit-button"
            onClick={onEdit}
            disabled={soloLectura}
          >
            <Pencil size={16} />
            Editar
          </button>

          <div className="yolia-card-actions">
            {puedeEnviar && (
              <button
                type="button"
                className="send"
                title="Enviar a revisión"
                aria-label={`Enviar ${planta.nombre_comun} a revisión`}
                onClick={onSend}
                disabled={soloLectura}
              >
                <Send size={16} />
              </button>
            )}

            <button
              type="button"
              className="delete"
              title="Eliminar planta"
              aria-label={`Eliminar ${planta.nombre_comun}`}
              onClick={onDelete}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PlantsSkeleton() {
  return (
    <div className="yolia-plants-grid">
      {Array.from({
        length: 6,
      }).map((_, indice) => (
        <div
          key={indice}
          className="yolia-plant-skeleton"
        >
          <div />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
