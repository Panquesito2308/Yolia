import { API_URL } from '@/services/apiUrl';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'herbaia.token';

function convertirTexto(valor: unknown): string | null {
  if (typeof valor === 'string') {
    return valor.trim() || null;
  }

  if (Array.isArray(valor)) {
    const textos = valor
      .map(convertirTexto)
      .filter((texto): texto is string => texto !== null);

    return textos.length ? textos.join('\n') : null;
  }

  return null;
}

function normalizarPlanta(planta: PlantaApi): PlantaApi {
  const datos = planta as PlantaApi & {
    imagen?: unknown;
    familia?: unknown;
  };

  return {
    ...planta,
    imagen_principal:
      convertirTexto(datos.imagen_principal) ||
      convertirTexto(datos.imagen),
    familia_botanica:
      convertirTexto(datos.familia_botanica) ||
      convertirTexto(datos.familia),
    beneficios: convertirTexto(datos.beneficios),
  };
}

/*
|--------------------------------------------------------------------------
| TIPOS
|--------------------------------------------------------------------------
*/

export interface PlantaApi {
  id_planta: number;
  nombre_comun: string;
  nombre_cientifico: string;

  familia_botanica?: string | null;
  descripcion?: string | null;

  id_categoria?: number | null;
  categoria?: string | null;

  imagen_principal?: string | null;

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

  created_at?: string | null;
  updated_at?: string | null;

  estado_revision?: string | null;
  aprobado_por?: number | null;
  fecha_aprobacion?: string | null;
  observaciones_revision?: string | null;

  centro_investigacion?: string | null;
  investigador?: string | null;
  nombre_aprobador?: string | null;

  /*
  |--------------------------------------------------------------------------
  | CAMPOS DE FAVORITOS
  |--------------------------------------------------------------------------
  */

  id_favorito?: number;
  id_usuario?: number;
}

/*
|--------------------------------------------------------------------------
| RESPUESTAS API
|--------------------------------------------------------------------------
*/

interface RespuestaPlanta {
  ok?: boolean;
  planta?: PlantaApi;
  mensaje?: string;
}

interface RespuestaGeneral {
  ok?: boolean;
  mensaje?: string;

  favorito?: {
    id_favorito?: number;
    id_usuario?: number;
    id_planta?: number;
    nombre_comun?: string;
  };

  id_planta?: number;
}

/*
|--------------------------------------------------------------------------
| LEER JSON
|--------------------------------------------------------------------------
*/

async function leerJson<T>(
  respuesta: Response
): Promise<T> {
  const texto = await respuesta.text();

  try {
    return JSON.parse(texto) as T;
  } catch {
    throw new Error(
      `El servidor respondió con un formato incorrecto (${respuesta.status})`
    );
  }
}

/*
|--------------------------------------------------------------------------
| OBTENER TOKEN
|--------------------------------------------------------------------------
*/

async function obtenerToken(): Promise<string> {
  const token =
    await AsyncStorage.getItem(TOKEN_KEY);

  if (!token) {
    throw new Error(
      'No hay una sesión activa. Inicia sesión nuevamente.'
    );
  }

  return token;
}

/*
|--------------------------------------------------------------------------
| OBTENER TODAS LAS PLANTAS
|--------------------------------------------------------------------------
*/

export async function obtenerPlantas(
  filtros: {
    q?: string;
    categoria?: string;
  } = {}
): Promise<PlantaApi[]> {
  const parametros =
    new URLSearchParams();

  if (filtros.q) {
    parametros.set(
      'q',
      filtros.q
    );
  }

  if (filtros.categoria) {
    parametros.set(
      'categoria',
      filtros.categoria
    );
  }

  const consulta =
    parametros.toString();

  const url =
    `${API_URL}/api/plantas${
      consulta
        ? `?${consulta}`
        : ''
    }`;

  try {
    const respuesta =
      await fetch(url);

    if (!respuesta.ok) {
      throw new Error(
        `No fue posible obtener las plantas (${respuesta.status})`
      );
    }

    const datos = await leerJson<
  PlantaApi[] | { ok?: boolean; plantas?: PlantaApi[] }
>(respuesta);

const plantas = Array.isArray(datos)
  ? datos
  : datos.plantas;

if (!Array.isArray(plantas)) {
  throw new Error(
    'La API devolvió un formato de plantas inesperado'
  );
}
return plantas.map(normalizarPlanta);
  } catch (error) {
    console.error(
      'Error al obtener plantas:',
      error
    );

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      'No fue posible conectar con la API'
    );
  }
}

/*
|--------------------------------------------------------------------------
| OBTENER UNA PLANTA POR ID
|--------------------------------------------------------------------------
*/

export async function obtenerPlantaPorId(
  id: string | number
): Promise<PlantaApi> {
  try {
    const respuesta =
      await fetch(
        `${API_URL}/api/plantas/${id}`
      );

    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error(
          'La planta no fue encontrada'
        );
      }

      throw new Error(
        `No fue posible obtener la planta (${respuesta.status})`
      );
    }

    const datos =
      await leerJson<
        PlantaApi | RespuestaPlanta
      >(respuesta);

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA DIRECTA
    |--------------------------------------------------------------------------
    */

    if (
      typeof datos === 'object' &&
      datos !== null &&
      'id_planta' in datos
    ) {
return normalizarPlanta(datos as PlantaApi);    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA { planta: {...} }
    |--------------------------------------------------------------------------
    */

    const resultado =
      datos as RespuestaPlanta;

    if (resultado.planta) {
      return normalizarPlanta(resultado.planta);
    }

    throw new Error(
      resultado.mensaje ||
        'No fue posible obtener la planta'
    );
  } catch (error) {
    console.error(
      `Error al obtener planta ${id}:`,
      error
    );

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      'No fue posible conectar con la API'
    );
  }
}

/*
|--------------------------------------------------------------------------
| OBTENER FAVORITOS
|--------------------------------------------------------------------------
|
| IMPORTANTE:
|
| El backend devuelve directamente:
|
| [
|   {...},
|   {...}
| ]
|
| NO devuelve:
|
| {
|   favoritos: [...]
| }
|
|--------------------------------------------------------------------------
*/

export async function obtenerFavoritos():
Promise<PlantaApi[]> {
  try {
    const token =
      await obtenerToken();

    const respuesta =
      await fetch(
        `${API_URL}/api/favoritos`,
        {
          method: 'GET',

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    const datos =
      await leerJson<
        PlantaApi[] | RespuestaGeneral
      >(respuesta);

    if (!respuesta.ok) {
      const error =
        datos as RespuestaGeneral;

      throw new Error(
        error.mensaje ||
          'No fue posible obtener los favoritos'
      );
    }

    /*
    |--------------------------------------------------------------------------
    | EL BACKEND DEVUELVE UN ARRAY DIRECTAMENTE
    |--------------------------------------------------------------------------
    */

    if (!Array.isArray(datos)) {
      throw new Error(
        'La API devolvió un formato de favoritos inesperado'
      );
    }

    return datos.map(normalizarPlanta);
  } catch (error) {
    console.error(
      'Error al obtener favoritos:',
      error
    );

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      'No fue posible conectar con la API'
    );
  }
}

/*
|--------------------------------------------------------------------------
| AGREGAR FAVORITO
|--------------------------------------------------------------------------
*/

export async function agregarFavorito(
  idPlanta: number
): Promise<void> {
  try {
    const token =
      await obtenerToken();

    const respuesta =
      await fetch(
        `${API_URL}/api/favoritos`,
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            id_planta: idPlanta,
          }),
        }
      );

    const datos =
      await leerJson<RespuestaGeneral>(
        respuesta
      );

    if (!respuesta.ok) {
      throw new Error(
        datos.mensaje ||
          'No fue posible guardar el favorito'
      );
    }
  } catch (error) {
    console.error(
      'Error al agregar favorito:',
      error
    );

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      'No fue posible guardar el favorito'
    );
  }
}

/*
|--------------------------------------------------------------------------
| QUITAR FAVORITO
|--------------------------------------------------------------------------
*/

export async function quitarFavorito(
  idPlanta: number
): Promise<void> {
  try {
    const token =
      await obtenerToken();

    const respuesta =
      await fetch(
        `${API_URL}/api/favoritos/${idPlanta}`,
        {
          method: 'DELETE',

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    const datos =
      await leerJson<RespuestaGeneral>(
        respuesta
      );

    if (!respuesta.ok) {
      throw new Error(
        datos.mensaje ||
          'No fue posible quitar el favorito'
      );
    }
  } catch (error) {
    console.error(
      'Error al quitar favorito:',
      error
    );

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      'No fue posible quitar el favorito'
    );
  }
}