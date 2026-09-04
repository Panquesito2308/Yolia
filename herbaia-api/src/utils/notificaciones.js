const pool = require("../config/db");

/**
 * Crea una notificación para un usuario específico.
 */
const crearNotificacion = async ({
  idUsuario,
  titulo,
  mensaje,
  tipo = "sistema",
  prioridad = "normal",
  url = null,
  connection = null,
}) => {
  const ejecutor = connection || pool;

  if (
    !Number.isInteger(Number(idUsuario)) ||
    Number(idUsuario) <= 0
  ) {
    throw new Error(
      "El id del usuario no es válido"
    );
  }

  if (!titulo || !mensaje) {
    throw new Error(
      "El título y el mensaje son obligatorios"
    );
  }

  await ejecutor.query(
    `
    INSERT INTO notificaciones (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      prioridad,
      url
    )
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      Number(idUsuario),
      titulo.trim(),
      mensaje.trim(),
      tipo,
      prioridad,
      url || null,
    ]
  );
};

/**
 * Crea una notificación para todos
 * los usuarios que tengan un rol determinado.
 */
const notificarRol = async ({
  rol,
  titulo,
  mensaje,
  tipo = "sistema",
  prioridad = "normal",
  url = null,
  connection = null,
}) => {
  const ejecutor = connection || pool;

  if (!rol || !titulo || !mensaje) {
    throw new Error(
      "El rol, título y mensaje son obligatorios"
    );
  }

  const [resultado] = await ejecutor.query(
    `
    INSERT INTO notificaciones (
      id_usuario,
      titulo,
      mensaje,
      tipo,
      prioridad,
      url
    )
    SELECT
      id_usuario,
      ?,
      ?,
      ?,
      ?,
      ?
    FROM usuarios
    WHERE rol = ?
    `,
    [
      titulo.trim(),
      mensaje.trim(),
      tipo,
      prioridad,
      url || null,
      rol,
    ]
  );

  return {
    totalNotificados:
      resultado.affectedRows || 0,
  };
};

module.exports = {
  crearNotificacion,
  notificarRol,
};