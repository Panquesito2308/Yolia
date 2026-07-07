const pool = require("../config/db");

const obtenerHistorialRevisiones = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        r.id_revision,
        r.estado,
        r.observaciones,
        r.fecha_revision,

        p.id_planta,
        p.nombre_comun,

        u.id_usuario,
        u.nombre AS investigador,

        c.id_centro,
        c.nombre AS centro

      FROM revisiones_plantas r

      INNER JOIN plantas p
        ON r.id_planta = p.id_planta

      INNER JOIN usuarios u
        ON r.id_investigador = u.id_usuario

      LEFT JOIN centros_investigacion c
        ON r.id_centro = c.id_centro

      ORDER BY r.fecha_revision DESC
    `);

    res.json(rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al obtener historial"
    });
  }
};

module.exports = {
  obtenerHistorialRevisiones
};