
import { openDB, type DBSchema } from "idb";

export interface CategoriaOffline {
  id_categoria: number;
  nombre: string;
  descripcion?: string | null;
}

export interface SintomaOffline {
  id_sintoma: number;
  nombre: string;
  descripcion: string | null;
  tipo?: string | null;
}

interface CatalogosDB extends DBSchema {
  catalogos: {
    key: string;
    value: {
      clave: string;
      datos: CategoriaOffline[] | SintomaOffline[];
      actualizado: number;
    };
  };
}

const database = openDB<CatalogosDB>(
  "yolia-admin-catalogos",
  1,
  {
    upgrade(db) {
      if (!db.objectStoreNames.contains("catalogos")) {
        db.createObjectStore("catalogos", {
          keyPath: "clave",
        });
      }
    },
  }
);

export async function guardarCategorias(
  categorias: CategoriaOffline[]
): Promise<void> {
  const db = await database;

  await db.put("catalogos", {
    clave: "categorias",
    datos: categorias,
    actualizado: Date.now(),
  });
}

export async function guardarSintomas(
  sintomas: SintomaOffline[]
): Promise<void> {
  const db = await database;

  await db.put("catalogos", {
    clave: "sintomas",
    datos: sintomas,
    actualizado: Date.now(),
  });
}

export async function obtenerCategoriasOffline():
  Promise<CategoriaOffline[]> {
  const db = await database;
  const resultado = await db.get("catalogos", "categorias");

  return (resultado?.datos ?? []) as CategoriaOffline[];
}

export async function obtenerSintomasOffline():
  Promise<SintomaOffline[]> {
  const db = await database;
  const resultado = await db.get("catalogos", "sintomas");

  return (resultado?.datos ?? []) as SintomaOffline[];
}
