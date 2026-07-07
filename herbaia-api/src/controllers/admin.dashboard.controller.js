const pool = require("../config/db");

const obtenerDashboardAdmin = async (req, res) => {
  try {
    const [[totalPlantas]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM plantas
    `);

    const [[aprobadas]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM plantas
      WHERE estado_revision = 'aprobada'
    `);

    const [[pendientes]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM plantas
      WHERE estado_revision = 'pendiente_revision'
    `);

    const [[rechazadas]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM plantas
      WHERE estado_revision = 'rechazada'
    `);

    const [[borradores]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM plantas
      WHERE estado_revision = 'borrador'
    `);

    const [[centros]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM centros_investigacion
      WHERE activo = 1
    `);

    const [[investigadores]] = await pool.query(`
      SELECT COUNT(*) AS total
      FROM usuarios
      WHERE rol = 'investigador'
    `);

    const [ultimasRevisiones] = await pool.query(`
      SELECT 
        r.id_revision,
        r.estado,
        r.observaciones,
        r.fecha_revision,
        p.nombre_comun AS planta,
        u.nombre AS investigador,
        c.nombre AS centro
      FROM revisiones_plantas r
      INNER JOIN plantas p ON r.id_planta = p.id_planta
      INNER JOIN usuarios u ON r.id_investigador = u.id_usuario
      LEFT JOIN centros_investigacion c ON r.id_centro = c.id_centro
      ORDER BY r.fecha_revision DESC
      LIMIT 5
    `);

    res.json({
      totalPlantas: totalPlantas.total,
      aprobadas: aprobadas.total,
      pendientes: pendientes.total,
      rechazadas: rechazadas.total,
      borradores: borradores.total,
      centros: centros.total,
      investigadores: investigadores.total,
      ultimasRevisiones,
    });
  } catch (error) {
    console.error("Error al obtener dashboard admin:", error);
    res.status(500).json({
      mensaje: "Error al obtener datos del dashboard",
    });
  }
};

module.exports = {
  obtenerDashboardAdmin,
};