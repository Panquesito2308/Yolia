const pool = require("../config/db");

const listarSintomas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id_sintoma, nombre, descripcion
      FROM sintomas
      WHERE activo = 1
      ORDER BY nombre ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al listar síntomas:", error);
    res.status(500).json({
      mensaje: "Error al listar síntomas",
    });
  }
};

module.exports = {
  listarSintomas,
};