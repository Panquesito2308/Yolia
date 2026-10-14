const pool = require("../config/db");

/**
 * Obtiene todas las categorías activas
 * ordenadas alfabéticamente.
 */
const obtenerCategorias = async (req, res) => {
  try {
    const [categorias] = await pool.query(
      `
      SELECT
        id_categoria,
        nombre,
        descripcion
      FROM categorias
      ORDER BY nombre ASC
      `
    );

    return res.status(200).json(categorias);
  } catch (error) {
    console.error(
      "Error al obtener categorías:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Ocurrió un error al obtener las categorías.",
    });
  }
};

module.exports = {
  obtenerCategorias,
};