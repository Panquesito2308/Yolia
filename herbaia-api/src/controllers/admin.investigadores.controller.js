    const pool = require("../config/db");

const obtenerInvestigadores = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.id_usuario,
        u.nombre,
        u.email,
        u.telefono,
        u.rol,
        u.id_centro,
        c.nombre AS centro
      FROM usuarios u
      LEFT JOIN centros_investigacion c
        ON u.id_centro = c.id_centro
      WHERE u.rol = 'investigador'
      ORDER BY u.nombre
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al obtener investigadores",
    });
  }
};

const asignarCentro = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_centro } = req.body;

    await pool.query(
      `
      UPDATE usuarios
      SET id_centro = ?
      WHERE id_usuario = ?
    `,
      [id_centro, id]
    );

    res.json({
      mensaje: "Centro asignado correctamente",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      mensaje: "Error al asignar centro",
    });
  }
};

module.exports = {
  obtenerInvestigadores,
  asignarCentro,
};