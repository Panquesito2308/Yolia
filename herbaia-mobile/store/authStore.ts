
import {
  cerrarSesionApi,
  iniciarSesion,
  iniciarSesionGoogle,
  obtenerSesion,
  registrarUsuario,
  type Usuario,
} from '@/services/authApi';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const TOKEN_KEY = 'herbaia.token';

// ESTADO DE AUTENTICACIÓN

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

// LISTENERS

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(patch: Partial<AuthState>) {
  state = {
    ...state,
    ...patch,
  };

  emit();
}

// SUSCRIPCIÓN

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

// OBTENER ESTADO

export function getAuthState() {
  return state;
}

// GUARDAR SESIÓN

async function guardarSesion(
  token: string,
  usuario: Usuario
) {
  await AsyncStorage.setItem(TOKEN_KEY, token);

  setState({
    ready: true,
    token,
    user: usuario,
  });
}

// CARGAR SESIÓN

export async function loadSession() {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);

    if (!token) {
      setState({
        ready: true,
        token: null,
        user: null,
      });

      return;
    }

    const user = await obtenerSesion(token);

    setState({
      ready: true,
      token,
      user,
    });
  } catch {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } finally {
      setState({
        ready: true,
        token: null,
        user: null,
      });
    }
  }
}

// LOGIN CON CORREO Y CONTRASEÑA

export async function login(
  correo: string,
  password: string
) {
  const { usuario, token } = await iniciarSesion(
    correo,
    password
  );

  await guardarSesion(token, usuario);
}

// LOGIN CON GOOGLE

export async function loginWithGoogle(
  credential: string
) {
  const { usuario, token } =
    await iniciarSesionGoogle(credential);

  await guardarSesion(token, usuario);
}

// REGISTRO

export async function register(
  nombre: string,
  correo: string,
  password: string
) {
  const { usuario, token } = await registrarUsuario(
    nombre,
    correo,
    password
  );

  await guardarSesion(token, usuario);
}

// ACTUALIZAR USUARIO LOCAL

export function updateAuthUser(user: Usuario) {
  setState({ user });
}

// REFRESCAR USUARIO DESDE EL SERVIDOR

let refreshPromise: Promise<Usuario> | null = null;
let refreshToken: string | null = null;

export async function refreshAuthUser(): Promise<Usuario> {
  const token = state.token;

  if (!token) {
    throw new Error('No existe una sesión activa');
  }

  // Evitar varias consultas simultáneas con el mismo token.
  if (refreshPromise && refreshToken === token) {
    return refreshPromise;
  }

  const promise = (async () => {
    const user = await obtenerSesion(token);

    // Evitar actualizar otra cuenta si cambió la sesión.
    if (state.token === token) {
      setState({ user });
    }

    return user;
  })();

  refreshPromise = promise;
  refreshToken = token;

  try {
    return await promise;
  } finally {
    if (refreshPromise === promise) {
      refreshPromise = null;
      refreshToken = null;
    }
  }
}

// CERRAR SESIÓN DE YOLIA

export async function logout() {
  const token = state.token;

  if (token) {
    try {
      await cerrarSesionApi(token);
    } catch (error) {
      console.warn(
        'No se pudo cerrar la sesión en el servidor:',
        error
      );
    }
  }

  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } finally {
    setState({
      token: null,
      user: null,
      ready: true,
    });
  }
}

// HOOK

export function useAuth() {
  return useSyncExternalStore(
    subscribeAuth,
    getAuthState,
    getAuthState
  );
}
