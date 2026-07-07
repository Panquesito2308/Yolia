const pool = require("../config/db");

const obtenerCentros = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id_centro,
        nombre,
        institucion,
        correo_contacto,
        telefono,
        activo
      FROM centros_investigacion
      WHERE activo = 1
      ORDER BY nombre ASC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener centros:", error);
    res.status(500).json({
      mensaje: "Error al obtener centros de investigación",
    });
  }
};

module.exports = {
  obtenerCentros,
};