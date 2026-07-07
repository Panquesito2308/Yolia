const pool = require("../config/db");

const listarPendientes = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.indicaciones,
        p.beneficios,
        p.nivel_evidencia,
        p.imagen_principal,
        p.estado_revision,
        c.nombre AS categoria
      FROM plantas p
      LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE p.estado_revision = 'pendiente_revision'
      ORDER BY p.id_planta DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al listar pendientes:", error);
    res.status(500).json({
      mensaje: "Error al listar plantas pendientes",
    });
  }
};

const revisarPlanta = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const id_investigador = req.usuario.id_usuario;
    const { id } = req.params;
    const { decision, observaciones, id_centro } = req.body;

    if (!decision || !["aprobada", "rechazada"].includes(decision)) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "La decisión debe ser aprobada o rechazada",
      });
    }

    const [planta] = await connection.query(
      `
      SELECT id_planta, estado_revision
      FROM plantas
      WHERE id_planta = ?
      LIMIT 1
      `,
      [id]
    );

    if (planta.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    if (planta[0].estado_revision !== "pendiente_revision") {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "La planta no está pendiente de revisión",
      });
    }

    await connection.query(
      `
      INSERT INTO revisiones_plantas (
        id_planta,
        id_investigador,
        id_centro,
        estado,
        observaciones
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        id,
        id_investigador,
        id_centro || null,
        decision,
        observaciones || null,
      ]
    );

    await connection.query(
      `
      UPDATE plantas
      SET 
        estado_revision = ?,
        aprobado_por = ?,
        fecha_aprobacion = CASE WHEN ? = 'aprobada' THEN NOW() ELSE NULL END,
        observaciones_revision = ?
      WHERE id_planta = ?
      `,
      [
        decision,
        decision === "aprobada" ? id_investigador : null,
        decision,
        observaciones || null,
        id,
      ]
    );

    await connection.commit();

    res.json({
      mensaje:
        decision === "aprobada"
          ? "Planta aprobada correctamente"
          : "Planta rechazada correctamente",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al revisar planta:", error);
    res.status(500).json({
      mensaje: "Error al revisar planta",
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  listarPendientes,
  revisarPlanta,
};