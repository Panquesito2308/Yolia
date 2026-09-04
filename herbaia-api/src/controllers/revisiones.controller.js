const pool = require("../config/db");

/* =========================
   OBTENER HISTORIAL DE REVISIONES
   Devuelve una revisión por planta
   y usa el estado actual de la planta
========================= */
const obtenerHistorialRevisiones = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        r.id_revision,

        CASE
          WHEN p.estado_revision = 'pendiente_revision'
            THEN 'pendiente'
          WHEN p.estado_revision = 'aprobada'
            THEN 'aprobada'
          WHEN p.estado_revision = 'rechazada'
            THEN 'rechazada'
          ELSE 'pendiente'
        END AS estado,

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

      INNER JOIN (
        SELECT
          id_planta,
          MAX(id_revision) AS ultima_revision
        FROM revisiones_plantas
        GROUP BY id_planta
      ) ultimas
        ON ultimas.id_planta = r.id_planta
        AND ultimas.ultima_revision = r.id_revision

      ORDER BY
        r.fecha_revision DESC,
        r.id_revision DESC
    `);

    return res.json(rows);
  } catch (error) {
    console.error(
      "Error al obtener historial de revisiones:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener historial de revisiones",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

module.exports = {
  obtenerHistorialRevisiones,
};