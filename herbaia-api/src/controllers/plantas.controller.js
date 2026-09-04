const pool = require("../config/db");

const obtenerPlantas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        c.nombre AS categoria,
        p.imagen_principal,
        ci.nombre AS centro_investigacion,
        p.fecha_aprobacion
      FROM plantas p
      INNER JOIN categorias c 
        ON p.id_categoria = c.id_categoria
      LEFT JOIN usuarios u
        ON p.aprobado_por = u.id_usuario
      LEFT JOIN centros_investigacion ci
        ON u.id_centro = ci.id_centro
      WHERE p.estado_revision = 'aprobada'
      ORDER BY p.id_planta DESC
    `);

    res.json(rows);
  } catch (error) {
  console.error("Error al obtener plantas:", error);

  res.status(500).json({
    mensaje: "Error interno del servidor",
    error: error.message,
    codigo: error.code,
    errno: error.errno,
    sqlState: error.sqlState
  });
}
};

const obtenerPlantaPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.habitat,
        p.distribucion_geografica,
        p.indicaciones,
        p.beneficios,
        p.parte_utilizada,
        p.preparacion,
        p.administracion,
        p.dosis,
        p.contraindicaciones,
        p.efectos_secundarios,
        p.interacciones,
        p.embarazo_lactancia,
        p.nivel_evidencia,
        p.presentaciones,
        p.imagen_principal,
        p.fecha_aprobacion,
        c.nombre AS categoria,
        ci.nombre AS centro_investigacion
      FROM plantas p
      INNER JOIN categorias c 
        ON p.id_categoria = c.id_categoria
      LEFT JOIN usuarios u
        ON p.aprobado_por = u.id_usuario
      LEFT JOIN centros_investigacion ci
        ON u.id_centro = ci.id_centro
      WHERE p.id_planta = ?
      AND p.estado_revision = 'aprobada'
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "Planta no encontrada o no aprobada",
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error al obtener planta por ID:", error);
    res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

module.exports = {
  obtenerPlantas,
  obtenerPlantaPorId,
};