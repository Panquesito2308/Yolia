import { openDB, type DBSchema } from "idb";

export type TipoOperacion =
  | "CREAR_PLANTA"
  | "APROBAR_PLANTA"
  | "RECHAZAR_PLANTA";
export type EstadoOperacion =
  | "pendiente"
  | "sincronizando"
  | "error"
  | "requiere_revision";

export interface DatosNuevaPlanta {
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
  categorias: number[];
  sintomas: number[];
}
export interface PlantaOffline {
  id: string;
  nombre: string;
  nombreCientifico?: string;
  descripcion?: string;
  fechaGuardado: number;
}
export interface PlantaEnConflicto {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;
  estado_revision?: string;
}
export interface OperacionOffline {
  id: string;
  tipo: TipoOperacion;
  usuarioId?: string;
  datos: Record<string, unknown>;
  fechaCreacion: number;
  estado: EstadoOperacion;
  ultimoError?: string;
  plantaExistente?: PlantaEnConflicto;
}
interface YoliaDB extends DBSchema {
  plantas: { key: string; value: PlantaOffline };
  operaciones: {
    key: string;
    value: OperacionOffline;
    indexes: { "por-estado": string };
  };
}
const dbPromise = openDB<YoliaDB>("yolia-admin-offline", 2, {
  upgrade(db, _oldVersion, _newVersion, transaction) {
    if (!db.objectStoreNames.contains("plantas"))
      db.createObjectStore("plantas", { keyPath: "id" });
    if (!db.objectStoreNames.contains("operaciones")) {
      const store = db.createObjectStore("operaciones", { keyPath: "id" });
      store.createIndex("por-estado", "estado");
    } else {
      const store = transaction.objectStore("operaciones");
      if (!store.indexNames.contains("por-estado"))
        store.createIndex("por-estado", "estado");
    }
  },
});
export async function guardarPlanta(planta: PlantaOffline): Promise<void> {
  const db = await dbPromise;
  await db.put("plantas", planta);
}
export async function obtenerPlantasOffline(): Promise<PlantaOffline[]> {
  return (await dbPromise).getAll("plantas");
}
export async function guardarOperacion(
  tipo: TipoOperacion,
  datos: Record<string, unknown>,
  usuarioId: string,
): Promise<OperacionOffline> {
  if (!usuarioId.trim())
    throw new Error("Se necesita identificar al administrador.");
  const operacion: OperacionOffline = {
    id: crypto.randomUUID(),
    tipo,
    usuarioId,
    datos,
    fechaCreacion: Date.now(),
    estado: "pendiente",
  };
  await (await dbPromise).add("operaciones", operacion);
  return operacion;
}
export async function obtenerOperacionesPendientes(
  usuarioId: string,
): Promise<OperacionOffline[]> {
  const operaciones = await (
    await dbPromise
  ).getAllFromIndex("operaciones", "por-estado", "pendiente");
  return operaciones.filter((o) => o.usuarioId === usuarioId);
}
export async function obtenerOperacionesUsuario(
  usuarioId: string,
): Promise<OperacionOffline[]> {
  const operaciones = await (await dbPromise).getAll("operaciones");
  return operaciones
    .filter((o) => o.usuarioId === usuarioId)
    .sort((a, b) => b.fechaCreacion - a.fechaCreacion);
}
export async function actualizarEstadoOperacion(
  id: string,
  usuarioId: string,
  estado: EstadoOperacion,
  ultimoError?: string,
  plantaExistente?: PlantaEnConflicto,
): Promise<void> {
  const tx = (await dbPromise).transaction("operaciones", "readwrite");
  const operacion = await tx.store.get(id);
  if (!operacion || operacion.usuarioId !== usuarioId) {
    await tx.done;
    throw new Error("Operación no encontrada.");
  }
  await tx.store.put({
    ...operacion,
    estado,
    ultimoError,
    plantaExistente: plantaExistente ?? operacion.plantaExistente,
  });
  await tx.done;
}
export async function eliminarOperacion(
  id: string,
  usuarioId: string,
): Promise<void> {
  const tx = (await dbPromise).transaction("operaciones", "readwrite");
  const operacion = await tx.store.get(id);
  if (!operacion || operacion.usuarioId !== usuarioId) {
    await tx.done;
    throw new Error("Operación no encontrada.");
  }
  await tx.store.delete(id);
  await tx.done;
}
