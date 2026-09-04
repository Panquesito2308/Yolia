const pool = require("../config/db");

/* =========================
   VALIDACIONES
========================= */

const REGEX_NOMBRE =
  /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s.,()'-]+$/;

const REGEX_CORREO =
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const REGEX_TELEFONO =
  /^\d{10}$/;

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
      GROUP BY
        c.id_centro,
        c.nombre,
        c.institucion,
        c.correo_contacto,
        c.telefono,
        c.activo
      ORDER BY c.nombre ASC
    `);

    return res.json(rows);
  } catch (error) {
    console.error(
      "Error al obtener centros:",
      error
    );

    return res.status(500).json({
      mensaje: "Error al obtener centros",
    });
  }
};

/* =========================
   OBTENER CENTRO POR ID
========================= */
const obtenerCentroPorId = async (
  req,
  res
) => {
  try {
    const idCentro = Number(
      req.params.id
    );

    if (
      !Number.isInteger(idCentro) ||
      idCentro <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El identificador del centro no es válido",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT
        id_centro,
        nombre,
        institucion,
        correo_contacto,
        telefono,
        activo
      FROM centros_investigacion
      WHERE id_centro = ?
      LIMIT 1
      `,
      [idCentro]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje: "Centro no encontrado",
      });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error(
      "Error al obtener centro:",
      error
    );

    return res.status(500).json({
      mensaje: "Error al obtener centro",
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

    const nombreLimpio =
      nombre?.trim() ?? "";

    const institucionLimpia =
      institucion?.trim() ?? "";

    const correoLimpio =
      correo_contacto
        ?.trim()
        .toLowerCase() ?? "";

    const telefonoLimpio =
      telefono?.trim() ?? "";

    if (
      !nombreLimpio ||
      !institucionLimpia ||
      !correoLimpio ||
      !telefonoLimpio
    ) {
      return res.status(400).json({
        mensaje:
          "Todos los campos son obligatorios",
      });
    }

    if (nombreLimpio.length < 3) {
      return res.status(400).json({
        mensaje:
          "El nombre del centro debe tener al menos 3 caracteres",
      });
    }

    if (
      !REGEX_NOMBRE.test(nombreLimpio)
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre del centro solo puede contener letras",
      });
    }

    if (
      institucionLimpia.length < 3
    ) {
      return res.status(400).json({
        mensaje:
          "La institución debe tener al menos 3 caracteres",
      });
    }

    if (
      !REGEX_NOMBRE.test(
        institucionLimpia
      )
    ) {
      return res.status(400).json({
        mensaje:
          "La institución solo puede contener letras",
      });
    }

    if (
      !REGEX_CORREO.test(correoLimpio)
    ) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico no es válido",
      });
    }

    if (
      !REGEX_TELEFONO.test(
        telefonoLimpio
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El teléfono debe contener exactamente 10 números",
      });
    }

    const [centrosConMismoNombre] =
      await pool.query(
        `
        SELECT id_centro
        FROM centros_investigacion
        WHERE LOWER(nombre) = LOWER(?)
        LIMIT 1
        `,
        [nombreLimpio]
      );

    if (
      centrosConMismoNombre.length > 0
    ) {
      return res.status(409).json({
        mensaje:
          "Ya existe un centro con ese nombre",
      });
    }

    const [centrosConMismoCorreo] =
      await pool.query(
        `
        SELECT id_centro
        FROM centros_investigacion
        WHERE LOWER(correo_contacto) = LOWER(?)
        LIMIT 1
        `,
        [correoLimpio]
      );

    if (
      centrosConMismoCorreo.length > 0
    ) {
      return res.status(409).json({
        mensaje:
          "Ya existe un centro con ese correo",
      });
    }

    const [resultado] =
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
          nombreLimpio,
          institucionLimpia,
          correoLimpio,
          telefonoLimpio,
        ]
      );

    return res.status(201).json({
      mensaje:
        "Centro creado correctamente",
      centro: {
        id_centro: resultado.insertId,
        nombre: nombreLimpio,
        institucion:
          institucionLimpia,
        correo_contacto:
          correoLimpio,
        telefono: telefonoLimpio,
        activo: 1,
        investigadores: 0,
      },
    });
  } catch (error) {
    console.error(
      "Error al crear centro:",
      error
    );

    return res.status(500).json({
      mensaje: "Error al crear centro",
    });
  }
};

/* =========================
   ACTUALIZAR CENTRO
========================= */
const actualizarCentro = async (
  req,
  res
) => {
  try {
    const idCentro = Number(
      req.params.id
    );

    const {
      nombre,
      institucion,
      correo_contacto,
      telefono,
    } = req.body;

    if (
      !Number.isInteger(idCentro) ||
      idCentro <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El identificador del centro no es válido",
      });
    }

    const nombreLimpio =
      nombre?.trim() ?? "";

    const institucionLimpia =
      institucion?.trim() ?? "";

    const correoLimpio =
      correo_contacto
        ?.trim()
        .toLowerCase() ?? "";

    const telefonoLimpio =
      telefono?.trim() ?? "";

    if (
      !nombreLimpio ||
      !institucionLimpia ||
      !correoLimpio ||
      !telefonoLimpio
    ) {
      return res.status(400).json({
        mensaje:
          "Todos los campos son obligatorios",
      });
    }

    if (nombreLimpio.length < 3) {
      return res.status(400).json({
        mensaje:
          "El nombre del centro debe tener al menos 3 caracteres",
      });
    }

    if (
      !REGEX_NOMBRE.test(nombreLimpio)
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre del centro solo puede contener letras",
      });
    }

    if (
      institucionLimpia.length < 3
    ) {
      return res.status(400).json({
        mensaje:
          "La institución debe tener al menos 3 caracteres",
      });
    }

    if (
      !REGEX_NOMBRE.test(
        institucionLimpia
      )
    ) {
      return res.status(400).json({
        mensaje:
          "La institución solo puede contener letras",
      });
    }

    if (
      !REGEX_CORREO.test(correoLimpio)
    ) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico no es válido",
      });
    }

    if (
      !REGEX_TELEFONO.test(
        telefonoLimpio
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El teléfono debe contener exactamente 10 números",
      });
    }

    const [centroActual] =
      await pool.query(
        `
        SELECT id_centro
        FROM centros_investigacion
        WHERE id_centro = ?
        LIMIT 1
        `,
        [idCentro]
      );

    if (centroActual.length === 0) {
      return res.status(404).json({
        mensaje: "Centro no encontrado",
      });
    }

    const [centrosConMismoNombre] =
      await pool.query(
        `
        SELECT id_centro
        FROM centros_investigacion
        WHERE LOWER(nombre) = LOWER(?)
          AND id_centro <> ?
        LIMIT 1
        `,
        [nombreLimpio, idCentro]
      );

    if (
      centrosConMismoNombre.length > 0
    ) {
      return res.status(409).json({
        mensaje:
          "Ya existe otro centro con ese nombre",
      });
    }

    const [centrosConMismoCorreo] =
      await pool.query(
        `
        SELECT id_centro
        FROM centros_investigacion
        WHERE LOWER(correo_contacto) = LOWER(?)
          AND id_centro <> ?
        LIMIT 1
        `,
        [correoLimpio, idCentro]
      );

    if (
      centrosConMismoCorreo.length > 0
    ) {
      return res.status(409).json({
        mensaje:
          "Ya existe otro centro con ese correo",
      });
    }

    await pool.query(
      `
      UPDATE centros_investigacion
      SET
        nombre = ?,
        institucion = ?,
        correo_contacto = ?,
        telefono = ?
      WHERE id_centro = ?
      `,
      [
        nombreLimpio,
        institucionLimpia,
        correoLimpio,
        telefonoLimpio,
        idCentro,
      ]
    );

    return res.json({
      mensaje:
        "Centro actualizado correctamente",
    });
  } catch (error) {
    console.error(
      "Error al actualizar centro:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al actualizar centro",
    });
  }
};

/* =========================
   ACTIVAR / DESACTIVAR
========================= */
const cambiarEstadoCentro = async (
  req,
  res
) => {
  try {
    const idCentro = Number(
      req.params.id
    );

    const nuevoEstado = Number(
      req.body.activo
    );

    if (
      !Number.isInteger(idCentro) ||
      idCentro <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El identificador del centro no es válido",
      });
    }

    if (
      nuevoEstado !== 0 &&
      nuevoEstado !== 1
    ) {
      return res.status(400).json({
        mensaje:
          "El estado debe ser 0 o 1",
      });
    }

    const [resultado] =
      await pool.query(
        `
        UPDATE centros_investigacion
        SET activo = ?
        WHERE id_centro = ?
        `,
        [nuevoEstado, idCentro]
      );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Centro no encontrado",
      });
    }

    return res.json({
      mensaje:
        nuevoEstado === 1
          ? "Centro activado correctamente"
          : "Centro desactivado correctamente",
      activo: nuevoEstado,
    });
  } catch (error) {
    console.error(
      "Error al cambiar el estado del centro:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo cambiar el estado del centro",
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