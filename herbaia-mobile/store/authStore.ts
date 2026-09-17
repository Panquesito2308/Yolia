import {
  cerrarSesionApi,
  iniciarSesion,
  obtenerSesion,
  registrarUsuario,
  Usuario,
} from '@/services/authApi';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const TOKEN_KEY = 'herbaia.token';

/*
|--------------------------------------------------------------------------
| ESTADO DE AUTENTICACIÓN
|--------------------------------------------------------------------------
*/

type AuthState = {
  ready: boolean;
  token: string | null;
  user: Usuario | null;
};

let state: AuthState = {
  ready: false,
  token: null,
  user: null,
};

/*
|--------------------------------------------------------------------------
| LISTENERS
|--------------------------------------------------------------------------
*/

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(
    (listener) => listener()
  );
}

function setState(
  patch: Partial<AuthState>
) {
  state = {
    ...state,
    ...patch,
  };

  emit();
}

/*
|--------------------------------------------------------------------------
| SUSCRIPCIÓN
|--------------------------------------------------------------------------
*/

export function subscribeAuth(
  listener: () => void
) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/*
|--------------------------------------------------------------------------
| OBTENER ESTADO
|--------------------------------------------------------------------------
*/

export function getAuthState() {
  return state;
}

/*
|--------------------------------------------------------------------------
| CARGAR SESIÓN
|--------------------------------------------------------------------------
*/

export async function loadSession() {
  try {
    const token =
      await AsyncStorage.getItem(
        TOKEN_KEY
      );

    if (!token) {
      setState({
        ready: true,
        token: null,
        user: null,
      });

      return;
    }

    /*
    |--------------------------------------------------------------------------
    | RECUPERAR USUARIO DESDE API
    |--------------------------------------------------------------------------
    */

    const user =
      await obtenerSesion(token);

    setState({
      ready: true,
      token,
      user,
    });
  } catch {
    /*
    |--------------------------------------------------------------------------
    | TOKEN INVÁLIDO O EXPIRADO
    |--------------------------------------------------------------------------
    */

    await AsyncStorage.removeItem(
      TOKEN_KEY
    );

    setState({
      ready: true,
      token: null,
      user: null,
    });
  }
}

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/

export async function login(
  correo: string,
  password: string
) {
  const {
    usuario,
    token,
  } = await iniciarSesion(
    correo,
    password
  );

  await AsyncStorage.setItem(
    TOKEN_KEY,
    token
  );

  setState({
    ready: true,
    token,
    user: usuario,
  });
}

/*
|--------------------------------------------------------------------------
| REGISTRO
|--------------------------------------------------------------------------
*/

export async function register(
  nombre: string,
  correo: string,
  password: string
) {
  const {
    usuario,
    token,
  } = await registrarUsuario(
    nombre,
    correo,
    password
  );

  await AsyncStorage.setItem(
    TOKEN_KEY,
    token
  );

  setState({
    ready: true,
    token,
    user: usuario,
  });
}

/*
|--------------------------------------------------------------------------
| ACTUALIZAR USUARIO LOCAL
|--------------------------------------------------------------------------
|
| Se utiliza después de:
|
| - Editar perfil
| - Cambiar avatar
| - Cambiar datos personales
| - Cambiar estado Premium
|
*/

export function updateAuthUser(
  user: Usuario
) {
  setState({
    user,
  });
}

/*
|--------------------------------------------------------------------------
| REFRESCAR USUARIO DESDE EL BACKEND
|--------------------------------------------------------------------------
|
| Nos permite volver a consultar /api/auth/me.
|
*/

export async function refreshAuthUser() {
  const token = state.token;

  if (!token) {
    throw new Error(
      'No existe una sesión activa'
    );
  }

  const user =
    await obtenerSesion(token);

  setState({
    user,
  });

  return user;
}

/*
|--------------------------------------------------------------------------
| CERRAR SESIÓN
|--------------------------------------------------------------------------
*/

export async function logout() {
  const token = state.token;

  if (token) {
    try {
      await cerrarSesionApi(
        token
      );
    } catch {
      /*
      |--------------------------------------------------------------------------
      | Aunque falle la API cerramos localmente
      |--------------------------------------------------------------------------
      */
    }
  }

  await AsyncStorage.removeItem(
    TOKEN_KEY
  );

  setState({
    token: null,
    user: null,
    ready: true,
  });
}

/*
|--------------------------------------------------------------------------
| HOOK
|--------------------------------------------------------------------------
*/

export function useAuth() {
  return useSyncExternalStore(
    subscribeAuth,
    getAuthState,
    getAuthState
  );
}