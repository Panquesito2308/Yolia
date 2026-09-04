const pool = require("../config/db");

/**
 * GET /api/notificaciones
 *
 * Devuelve las últimas notificaciones
 * del usuario autenticado.
 */
const obtenerNotificaciones = async (
  req,
  res
) => {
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

    const limiteRecibido = Number(
      req.query?.limite
    );

    const limite =
      Number.isInteger(limiteRecibido) &&
      limiteRecibido > 0 &&
      limiteRecibido <= 50
        ? limiteRecibido
        : 10;

    const [notificaciones] =
      await pool.query(
        `
        SELECT
          id_notificacion,
          titulo,
          mensaje,
          tipo,
          prioridad,
          url,
          leida,
          fecha_lectura,
          created_at
        FROM notificaciones
        WHERE id_usuario = ?
        ORDER BY created_at DESC
        LIMIT ?
        `,
        [idUsuario, limite]
      );

    const [conteoRows] =
      await pool.query(
        `
        SELECT COUNT(*) AS total
        FROM notificaciones
        WHERE id_usuario = ?
          AND leida = 0
        `,
        [idUsuario]
      );

    return res.status(200).json({
      noLeidas:
        Number(conteoRows[0]?.total) || 0,

      notificaciones,
    });
  } catch (error) {
    console.error(
      "Error al obtener notificaciones:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudieron obtener las notificaciones",
    });
  }
};

/**
 * PUT /api/notificaciones/:id/leida
 *
 * Marca una notificación como leída.
 */
const marcarComoLeida = async (
  req,
  res
) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    const idNotificacion = Number(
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
      !Number.isInteger(idNotificacion) ||
      idNotificacion <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "La notificación no es válida",
      });
    }

    const [resultado] =
      await pool.query(
        `
        UPDATE notificaciones
        SET
          leida = 1,
          fecha_lectura =
            COALESCE(fecha_lectura, NOW())
        WHERE id_notificacion = ?
          AND id_usuario = ?
        `,
        [
          idNotificacion,
          idUsuario,
        ]
      );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje:
          "Notificación no encontrada",
      });
    }

    return res.status(200).json({
      mensaje:
        "Notificación marcada como leída",
    });
  } catch (error) {
    console.error(
      "Error al marcar notificación:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo actualizar la notificación",
    });
  }
};

/**
 * PUT /api/notificaciones/leer-todas
 *
 * Marca todas las notificaciones del
 * usuario como leídas.
 */
const marcarTodasComoLeidas = async (
  req,
  res
) => {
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

    await pool.query(
      `
      UPDATE notificaciones
      SET
        leida = 1,
        fecha_lectura =
          COALESCE(fecha_lectura, NOW())
      WHERE id_usuario = ?
        AND leida = 0
      `,
      [idUsuario]
    );

    return res.status(200).json({
      mensaje:
        "Todas las notificaciones fueron marcadas como leídas",
    });
  } catch (error) {
    console.error(
      "Error al marcar todas las notificaciones:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudieron actualizar las notificaciones",
    });
  }
};

/**
 * DELETE /api/notificaciones/:id
 *
 * Elimina una notificación del usuario.
 */
const eliminarNotificacion = async (
  req,
  res
) => {
  try {
    const idUsuario = Number(
      req.usuario?.id_usuario
    );

    const idNotificacion = Number(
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
      !Number.isInteger(idNotificacion) ||
      idNotificacion <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "La notificación no es válida",
      });
    }

    const [resultado] =
      await pool.query(
        `
        DELETE FROM notificaciones
        WHERE id_notificacion = ?
          AND id_usuario = ?
        `,
        [
          idNotificacion,
          idUsuario,
        ]
      );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje:
          "Notificación no encontrada",
      });
    }

    return res.status(200).json({
      mensaje:
        "Notificación eliminada correctamente",
    });
  } catch (error) {
    console.error(
      "Error al eliminar notificación:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo eliminar la notificación",
    });
  }
};

module.exports = {
  obtenerNotificaciones,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
};