
import {
  loadSession,
  refreshAuthUser,
  useAuth,
} from "@/store/authStore";

import { loadFavorites } from "@/store/favoritesStore";
import LoadingScreen from "@/components/LoadingScreen";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";

import {
  AppState,
  type AppStateStatus,
} from "react-native";

import "react-native-reanimated";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const { ready, token } = useAuth();

  const ultimoEstadoApp = useRef<AppStateStatus | null>(null);

  // RECUPERAR SESIÓN GUARDADA
  useEffect(() => {
    loadSession().catch((error) => {
      console.warn(
        "No se pudo recuperar la sesión:",
        error
      );
    });
  }, []);

  // CARGAR FAVORITOS CUANDO EXISTE SESIÓN
  useEffect(() => {
    if (!ready || !token) return;

    loadFavorites().catch((error) => {
      console.warn(
        "No se pudieron cargar los favoritos:",
        error
      );
    });
  }, [ready, token]);

  // ACTUALIZAR PREMIUM AL INICIAR O CAMBIAR DE SESIÓN
  useEffect(() => {
    if (!ready || !token) return;

    refreshAuthUser().catch((error) => {
      console.warn(
        "No se pudo actualizar el estado Premium:",
        error
      );
    });
  }, [ready, token]);

  // ACTUALIZAR PREMIUM CUANDO LA APP VUELVA A PRIMER PLANO
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nuevoEstado: AppStateStatus) => {
        const estadoAnterior = ultimoEstadoApp.current;

        ultimoEstadoApp.current = nuevoEstado;

        const regresoAPrimerPlano =
          (estadoAnterior === "background" ||
            estadoAnterior === "inactive") &&
          nuevoEstado === "active";

        if (!regresoAPrimerPlano) {
          return;
        }

        // Sin sesión, no necesitamos consultar Premium.
        if (!ready || !token) {
          return;
        }

        refreshAuthUser()
          .then((usuarioActualizado) => {
            console.log(
              "Estado Premium actualizado:",
              usuarioActualizado.es_premium
            );
          })
          .catch((error) => {
            console.warn(
              "No se pudo comprobar la suscripción:",
              error
            );
          });
      }
    );

    return () => {
      subscription.remove();
    };
  }, [ready, token]);

  // NUEVA PANTALLA DE CARGA ANIMADA
  if (!ready) {
    return <LoadingScreen />;
  }

  // NAVEGACIÓN PRINCIPAL
  return (
    <>
      <Stack>
        {/* Inicio */}
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />

        {/* Login */}
        <Stack.Screen
          name="login"
          options={{
            headerShown: false,
          }}
        />

        {/* Aplicación principal */}
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        {/* Detalle de planta */}
        <Stack.Screen
          name="plant/[id]"
          options={{
            headerShown: false,
          }}
        />

        {/* Chat */}
        <Stack.Screen
          name="chat"
          options={{
            headerShown: false,
          }}
        />
      </Stack>

      <StatusBar style="dark" />
    </>
  );
}
