
import {
  agregarFavorito,
  obtenerFavoritos,
  PlantaApi,
  quitarFavorito,
} from '@/services/plantsApi';

import { useAuth } from '@/store/authStore';
import { Alert } from 'react-native';
import { useSyncExternalStore } from 'react';

const LIMITE_FAVORITOS_GRATIS = 5;

let favorites: PlantaApi[] = [];
let loaded = false;

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeFavorites(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getFavorites() {
  return favorites;
}

export function isFavorite(id: string | number) {
  return favorites.some(
    (plant) => Number(plant.id_planta) === Number(id)
  );
}

export async function loadFavorites() {
  favorites = await obtenerFavoritos();
  loaded = true;
  emit();
}

export async function toggleFavorite(
  plant: PlantaApi,
  esPremium = false
) {
  const id = Number(plant.id_planta);

  // Permitir eliminar favoritos en cualquier plan.
  if (isFavorite(id)) {
    await quitarFavorito(id);

    favorites = favorites.filter(
      (item) => Number(item.id_planta) !== id
    );

    emit();
    return;
  }

  // Consultar la lista actual antes de aplicar el límite.
  await loadFavorites();

  // Evitar duplicados si la planta ya estaba guardada.
  if (isFavorite(id)) {
    return;
  }

  // Límite exclusivo para usuarios gratuitos.
  if (
    !esPremium &&
    favorites.length >= LIMITE_FAVORITOS_GRATIS
  ) {
    Alert.alert(
      'Límite de favoritos alcanzado',
      'Tu plan gratuito permite guardar hasta 5 plantas favoritas. Con Yolia Premium puedes guardar todas las plantas que quieras.',
      [{ text: 'Entendido' }]
    );

    return;
  }

  await agregarFavorito(id);

  favorites = [plant, ...favorites];

  emit();
}

export function useFavorites() {
  const { user } = useAuth();

  const items = useSyncExternalStore(
    subscribeFavorites,
    getFavorites,
    getFavorites
  );

  const esPremium =
    user?.es_premium === true ||
    user?.premium === true;

  return {
    favorites: items,
    loaded,
    isFavorite,
    toggleFavorite: (plant: PlantaApi) =>
      toggleFavorite(plant, esPremium),
    refresh: loadFavorites,
    esPremium,
    limiteFavoritos: esPremium
      ? null
      : LIMITE_FAVORITOS_GRATIS,
  };
}
