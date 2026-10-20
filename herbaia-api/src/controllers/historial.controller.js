const pool = require("../config/db");

/* =====================================================
   OBTENER HISTORIAL
===================================================== */

const obtenerHistorial = async (req, res) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const [historial] = await pool.query(
      `
      SELECT
        h.id_historial,
        h.fecha_consulta,

        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        p.imagen_principal,
        p.descripcion,

        c.nombre AS categoria

      FROM historial h

      INNER JOIN plantas p
        ON p.id_planta = h.id_planta

      LEFT JOIN categorias c
        ON c.id_categoria = p.id_categoria

      WHERE h.id_usuario = ?

      ORDER BY
        h.fecha_consulta DESC,
        h.id_historial DESC
      `,
      [idUsuario]
    );

    return res.status(200).json(historial);
  } catch (error) {
    console.error(
      "Error al obtener historial:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener el historial",
    });
  }
};

/* =====================================================
   REGISTRAR EN HISTORIAL
===================================================== */

const registrarHistorial = async (req, res) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    const idPlanta = Number(
      req.body?.id_planta
    );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    if (
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El id de la planta no es válido",
      });
    }

    /* Verificar que la planta exista */

    const [plantas] = await pool.query(
      `
      SELECT
        id_planta
      FROM plantas
      WHERE id_planta = ?
      LIMIT 1
      `,
      [idPlanta]
    );

    if (plantas.length === 0) {
      return res.status(404).json({
        mensaje:
          "La planta no existe",
      });
    }

    /* Registrar consulta */

    const [resultado] = await pool.query(
      `
      INSERT INTO historial (
        id_usuario,
        id_planta
      )
      VALUES (?, ?)
      `,
      [
        idUsuario,
        idPlanta,
      ]
    );

    return res.status(201).json({
      mensaje:
        "Planta agregada al historial",

      historial: {
        id_historial:
          resultado.insertId,

        id_planta:
          idPlanta,
      },
    });
  } catch (error) {
    console.error(
      "Error al registrar historial:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al registrar el historial",
    });
  }
};

/* =====================================================
   ELIMINAR UN REGISTRO
===================================================== */

const eliminarHistorial = async (req, res) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    const idHistorial = Number(
      req.params.id
    );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    if (
      !Number.isInteger(idHistorial) ||
      idHistorial <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El registro no es válido",
      });
    }

    const [resultado] = await pool.query(
      `
      DELETE FROM historial
      WHERE
        id_historial = ?
        AND id_usuario = ?
      `,
      [
        idHistorial,
        idUsuario,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje:
          "Registro de historial no encontrado",
      });
    }

    return res.status(200).json({
      mensaje:
        "Registro eliminado del historial",
    });
  } catch (error) {
    console.error(
      "Error al eliminar historial:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al eliminar el registro",
    });
  }
};

/* =====================================================
   VACIAR HISTORIAL
===================================================== */

const vaciarHistorial = async (req, res) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const [resultado] = await pool.query(
      `
      DELETE FROM historial
      WHERE id_usuario = ?
      `,
      [idUsuario]
    );

    return res.status(200).json({
      mensaje:
        "Historial eliminado correctamente",

      eliminados:
        resultado.affectedRows,
    });
  } catch (error) {
    console.error(
      "Error al vaciar historial:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al eliminar el historial",
    });
  }
};

module.exports = {
  obtenerHistorial,
  registrarHistorial,
  eliminarHistorial,
  vaciarHistorial,
};