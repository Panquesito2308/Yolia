const pool = require("../config/db");

const obtenerCategorias = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id_categoria,
        nombre,
        descripcion
      FROM categorias
      ORDER BY nombre ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};

module.exports = {
  obtenerCategorias,
};