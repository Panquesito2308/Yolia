const pool = require("../config/db");

/**
 * GET /api/admin/investigadores
 *
 * Obtiene todos los usuarios con rol investigador
 * junto con el centro de investigación asignado.
 */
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
      ORDER BY u.nombre ASC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error(
      "Error al obtener investigadores:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener investigadores",
    });
  }
};

/**
 * PUT /api/admin/investigadores/:id/centro
 *
 * Asigna o elimina el centro de investigación
 * de un usuario con rol investigador.
 */
const asignarCentro = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.params.id
    );

    const idCentroRecibido =
      req.body?.id_centro;

    const idCentro =
      idCentroRecibido === null ||
      idCentroRecibido === undefined ||
      idCentroRecibido === ""
        ? null
        : Number(idCentroRecibido);

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El identificador del investigador no es válido",
      });
    }

    if (
      idCentro !== null &&
      (
        !Number.isInteger(idCentro) ||
        idCentro <= 0
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El centro seleccionado no es válido",
      });
    }

    const [investigadores] =
      await pool.query(
        `
        SELECT
          id_usuario,
          nombre,
          email,
          rol
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        `,
        [idInvestigador]
      );

    if (investigadores.length === 0) {
      return res.status(404).json({
        mensaje:
          "El usuario no existe",
      });
    }

    const investigador =
      investigadores[0];

    if (
      investigador.rol !==
      "investigador"
    ) {
      return res.status(400).json({
        mensaje:
          "El usuario seleccionado no es investigador",
      });
    }

    if (idCentro !== null) {
      const [centros] =
        await pool.query(
          `
          SELECT
            id_centro,
            nombre
          FROM centros_investigacion
          WHERE id_centro = ?
          LIMIT 1
          `,
          [idCentro]
        );

      if (centros.length === 0) {
        return res.status(404).json({
          mensaje:
            "El centro de investigación no existe",
        });
      }
    }

    await pool.query(
      `
      UPDATE usuarios
      SET
        id_centro = ?,
        updated_at = NOW()
      WHERE
        id_usuario = ?
        AND rol = 'investigador'
      `,
      [
        idCentro,
        idInvestigador,
      ]
    );

    return res.status(200).json({
      mensaje:
        idCentro === null
          ? "Centro removido correctamente"
          : "Centro asignado correctamente",
    });
  } catch (error) {
    console.error(
      "Error al asignar centro:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al asignar centro",
    });
  }
};

module.exports = {
  obtenerInvestigadores,
  asignarCentro,
};