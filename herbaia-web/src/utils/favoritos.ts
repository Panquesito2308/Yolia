const KEY = "herbaia_favoritos";

export function obtenerFavoritos(): number[] {
  const data = localStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
}

export function guardarFavoritos(ids: number[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function toggleFavorito(id: number): number[] {
  const actuales = obtenerFavoritos();

  const nuevos = actuales.includes(id)
    ? actuales.filter((fav) => fav !== id)
    : [...actuales, id];

  guardarFavoritos(nuevos);
  return nuevos;
}