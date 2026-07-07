const pool = require("../config/db");

/* =========================
   OBTENER CENTROS
========================= */
const obtenerCentros = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        c.id_centro,
        c.nombre,
        c.institucion,
        c.correo_contacto,
        c.telefono,
        c.activo,
        COUNT(u.id_usuario) AS investigadores
      FROM centros_investigacion c
      LEFT JOIN usuarios u
        ON c.id_centro = u.id_centro
        AND u.rol = 'investigador'
      GROUP BY c.id_centro
      ORDER BY c.nombre
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener centros:", error);

    res.status(500).json({
      mensaje: "Error al obtener centros",
    });
  }
};

/* =========================
   CREAR CENTRO
========================= */
const crearCentro = async (req, res) => {
  try {
    const {
      nombre,
      institucion,
      correo_contacto,
      telefono,
    } = req.body;

    if (
      !nombre?.trim() ||
      !institucion?.trim() ||
      !correo_contacto?.trim() ||
      !telefono?.trim()
    ) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios",
      });
    }

    const [existe] = await pool.query(
      `
      SELECT id_centro
      FROM centros_investigacion
      WHERE nombre = ?
      LIMIT 1
      `,
      [nombre.trim()]
    );

    if (existe.length > 0) {
      return res.status(400).json({
        mensaje: "Ya existe un centro con ese nombre",
      });
    }

    await pool.query(
      `
      INSERT INTO centros_investigacion
      (
        nombre,
        institucion,
        correo_contacto,
        telefono,
        activo
      )
      VALUES (?, ?, ?, ?, 1)
      `,
      [
        nombre.trim(),
        institucion.trim(),
        correo_contacto.trim(),
        telefono.trim(),
      ]
    );

    res.status(201).json({
      mensaje: "Centro creado correctamente",
    });
  } catch (error) {
    console.error("Error al crear centro:", error);

    res.status(500).json({
      mensaje: "Error al crear centro",
    });
  }
};

/* =========================
   ACTUALIZAR CENTRO
========================= */
const actualizarCentro = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      nombre,
      institucion,
      correo_contacto,
      telefono,
      activo,
    } = req.body;

    if (
      !nombre?.trim() ||
      !institucion?.trim() ||
      !correo_contacto?.trim() ||
      !telefono?.trim()
    ) {
      return res.status(400).json({
        mensaje: "Todos los campos son obligatorios",
      });
    }

    await pool.query(
      `
      UPDATE centros_investigacion
      SET
        nombre = ?,
        institucion = ?,
        correo_contacto = ?,
        telefono = ?,
        activo = ?
      WHERE id_centro = ?
      `,
      [
        nombre.trim(),
        institucion.trim(),
        correo_contacto.trim(),
        telefono.trim(),
        activo,
        id,
      ]
    );

    res.json({
      mensaje: "Centro actualizado correctamente",
    });
  } catch (error) {
    console.error("Error al actualizar centro:", error);

    res.status(500).json({
      mensaje: "Error al actualizar centro",
    });
  }
};

/* =========================
   OBTENER CENTRO POR ID
========================= */
const obtenerCentroPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT *
      FROM centros_investigacion
      WHERE id_centro = ?
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "Centro no encontrado",
      });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al obtener centro",
    });
  }
};

/* =========================
   ACTIVAR / DESACTIVAR
========================= */
const cambiarEstadoCentro = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      UPDATE centros_investigacion
      SET activo = NOT activo
      WHERE id_centro = ?
      `,
      [id]
    );

    res.json({
      mensaje: "Estado actualizado correctamente",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al actualizar estado",
    });
  }
};

module.exports = {
  obtenerCentros,
  obtenerCentroPorId,
  crearCentro,
  actualizarCentro,
  cambiarEstadoCentro,
};