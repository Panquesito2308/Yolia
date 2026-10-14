const pool = require("../config/db");

const ROLES_VALIDOS = [
  "usuario",
  "investigador",
  "admin",
];

const ESTADOS_VALIDOS = [
  "activo",
  "bloqueado",
];

const limpiarTexto = (valor) => {
  if (typeof valor !== "string") {
    return "";
  }

  return valor.trim();
};

const normalizarEmail = (valor) => {
  return limpiarTexto(valor).toLowerCase();
};

const obtenerIdValido = (valor) => {
  const id = Number(valor);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return null;
  }

  return id;
};

/**
 * GET /api/admin/usuarios/estadisticas
 */
const obtenerEstadisticasUsuarios = async (
  req,
  res
) => {
  try {
    const [[estadisticas]] =
      await pool.query(`
        SELECT
          COUNT(*) AS total,

          SUM(
            CASE
              WHEN rol = 'usuario'
                THEN 1
              ELSE 0
            END
          ) AS usuarios,

          SUM(
            CASE
              WHEN rol = 'investigador'
                THEN 1
              ELSE 0
            END
          ) AS investigadores,

          SUM(
            CASE
              WHEN rol = 'admin'
                THEN 1
              ELSE 0
            END
          ) AS administradores,

          SUM(
            CASE
              WHEN es_premium = 1
                THEN 1
              ELSE 0
            END
          ) AS premium,

          SUM(
            CASE
              WHEN estado = 'activo'
                THEN 1
              ELSE 0
            END
          ) AS activos,

          SUM(
            CASE
              WHEN estado = 'bloqueado'
                THEN 1
              ELSE 0
            END
          ) AS bloqueados

        FROM usuarios
      `);

    return res.status(200).json({
      total:
        Number(estadisticas.total) || 0,

      usuarios:
        Number(estadisticas.usuarios) || 0,

      investigadores:
        Number(
          estadisticas.investigadores
        ) || 0,

      administradores:
        Number(
          estadisticas.administradores
        ) || 0,

      premium:
        Number(estadisticas.premium) || 0,

      activos:
        Number(estadisticas.activos) || 0,

      bloqueados:
        Number(
          estadisticas.bloqueados
        ) || 0,
    });
  } catch (error) {
    console.error(
      "Error al obtener estadísticas de usuarios:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener estadísticas de usuarios",
    });
  }
};

/**
 * GET /api/admin/usuarios
 */
const obtenerUsuarios = async (
  req,
  res
) => {
  try {
    const buscar =
      limpiarTexto(
        req.query?.buscar
      );

    const rol =
      limpiarTexto(
        req.query?.rol
      );

    const estado =
      limpiarTexto(
        req.query?.estado
      );

    if (
      rol &&
      !ROLES_VALIDOS.includes(rol)
    ) {
      return res.status(400).json({
        mensaje:
          "El filtro de rol no es válido",
      });
    }

    if (
      estado &&
      !ESTADOS_VALIDOS.includes(
        estado
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El filtro de estado no es válido",
      });
    }

    let sql = `
      SELECT
        id_usuario,
        nombre,
        email,
        telefono,
        avatar,
        rol,
        estado,
        es_premium,
        fecha_inicio_premium,
        fecha_fin_premium,
        fecha_registro,
        updated_at
      FROM usuarios
      WHERE 1 = 1
    `;

    const parametros = [];

    if (buscar) {
      sql += `
        AND (
          nombre LIKE ?
          OR email LIKE ?
          OR telefono LIKE ?
        )
      `;

      const termino =
        `%${buscar}%`;

      parametros.push(
        termino,
        termino,
        termino
      );
    }

    if (rol) {
      sql += `
        AND rol = ?
      `;

      parametros.push(rol);
    }

    if (estado) {
      sql += `
        AND estado = ?
      `;

      parametros.push(estado);
    }

    sql += `
      ORDER BY fecha_registro DESC
    `;

    const [usuarios] =
      await pool.query(
        sql,
        parametros
      );

    return res
      .status(200)
      .json(usuarios);
  } catch (error) {
    console.error(
      "Error al obtener usuarios:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener usuarios",
    });
  }
};

/**
 * GET /api/admin/usuarios/:id
 */
const obtenerUsuario = async (
  req,
  res
) => {
  try {
    const idUsuario =
      obtenerIdValido(
        req.params.id
      );

    if (!idUsuario) {
      return res.status(400).json({
        mensaje:
          "El identificador del usuario no es válido",
      });
    }

    const [usuarios] =
      await pool.query(
        `
        SELECT
          id_usuario,
          nombre,
          email,
          telefono,
          avatar,
          rol,
          estado,
          id_centro,
          es_premium,
          fecha_inicio_premium,
          fecha_fin_premium,
          google_id,
          proveedor_auth,
          fecha_registro,
          updated_at
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      usuarios.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    return res
      .status(200)
      .json(usuarios[0]);
  } catch (error) {
    console.error(
      "Error al obtener usuario:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al obtener usuario",
    });
  }
};

/**
 * PUT /api/admin/usuarios/:id
 */
const actualizarUsuario = async (
  req,
  res
) => {
  try {
    const idUsuario =
      obtenerIdValido(
        req.params.id
      );

    const idAdministrador = Number(
      req.usuario?.id_usuario
    );

    const nombre =
      limpiarTexto(
        req.body?.nombre
      );

    const email =
      normalizarEmail(
        req.body?.email
      );

    const rol =
      limpiarTexto(
        req.body?.rol
      );

    const estado =
      limpiarTexto(
        req.body?.estado
      );

    if (!idUsuario) {
      return res.status(400).json({
        mensaje:
          "El identificador del usuario no es válido",
      });
    }

    if (!nombre) {
      return res.status(400).json({
        mensaje:
          "El nombre es obligatorio",
      });
    }

    if (nombre.length < 3) {
      return res.status(400).json({
        mensaje:
          "El nombre debe tener al menos 3 caracteres",
      });
    }

    if (nombre.length > 150) {
      return res.status(400).json({
        mensaje:
          "El nombre no puede superar los 150 caracteres",
      });
    }

    if (!email) {
      return res.status(400).json({
        mensaje:
          "El correo es obligatorio",
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El correo electrónico no es válido",
      });
    }

    if (
      !ROLES_VALIDOS.includes(rol)
    ) {
      return res.status(400).json({
        mensaje:
          "El rol seleccionado no es válido",
      });
    }

    if (
      !ESTADOS_VALIDOS.includes(
        estado
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El estado seleccionado no es válido",
      });
    }

    if (
      idUsuario === idAdministrador &&
      estado === "bloqueado"
    ) {
      return res.status(400).json({
        mensaje:
          "No puedes bloquear tu propia cuenta",
      });
    }

    const [usuarios] =
      await pool.query(
        `
        SELECT
          id_usuario,
          rol,
          estado
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      usuarios.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    const [emailExistente] =
      await pool.query(
        `
        SELECT
          id_usuario
        FROM usuarios
        WHERE
          email = ?
          AND id_usuario != ?
        LIMIT 1
        `,
        [
          email,
          idUsuario,
        ]
      );

    if (
      emailExistente.length > 0
    ) {
      return res.status(409).json({
        mensaje:
          "Ese correo ya está en uso",
      });
    }

    const [resultado] =
      await pool.query(
        `
        UPDATE usuarios
        SET
          nombre = ?,
          email = ?,
          rol = ?,
          estado = ?,
          updated_at = NOW()
        WHERE id_usuario = ?
        `,
        [
          nombre,
          email,
          rol,
          estado,
          idUsuario,
        ]
      );

    if (
      resultado.affectedRows === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      mensaje:
        "Usuario actualizado correctamente",
    });
  } catch (error) {
    console.error(
      "Error al actualizar usuario:",
      error
    );

    if (
      error.code ===
      "ER_DUP_ENTRY"
    ) {
      return res.status(409).json({
        mensaje:
          "El correo ya está registrado",
      });
    }

    return res.status(500).json({
      mensaje:
        "Error al actualizar usuario",
    });
  }
};

/**
 * PUT /api/admin/usuarios/:id/bloquear
 */
const bloquearUsuario = async (
  req,
  res
) => {
  try {
    const idUsuario =
      obtenerIdValido(
        req.params.id
      );

    const idAdministrador = Number(
      req.usuario?.id_usuario
    );

    if (!idUsuario) {
      return res.status(400).json({
        mensaje:
          "El identificador del usuario no es válido",
      });
    }

    if (
      idUsuario === idAdministrador
    ) {
      return res.status(400).json({
        mensaje:
          "No puedes bloquear tu propia cuenta",
      });
    }

    const [resultado] =
      await pool.query(
        `
        UPDATE usuarios
        SET
          estado = 'bloqueado',
          updated_at = NOW()
        WHERE id_usuario = ?
        `,
        [idUsuario]
      );

    if (
      resultado.affectedRows === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      mensaje:
        "Usuario bloqueado correctamente",
    });
  } catch (error) {
    console.error(
      "Error al bloquear usuario:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al bloquear usuario",
    });
  }
};

/**
 * PUT /api/admin/usuarios/:id/activar
 */
const activarUsuario = async (
  req,
  res
) => {
  try {
    const idUsuario =
      obtenerIdValido(
        req.params.id
      );

    if (!idUsuario) {
      return res.status(400).json({
        mensaje:
          "El identificador del usuario no es válido",
      });
    }

    const [resultado] =
      await pool.query(
        `
        UPDATE usuarios
        SET
          estado = 'activo',
          updated_at = NOW()
        WHERE id_usuario = ?
        `,
        [idUsuario]
      );

    if (
      resultado.affectedRows === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      mensaje:
        "Usuario activado correctamente",
    });
  } catch (error) {
    console.error(
      "Error al activar usuario:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al activar usuario",
    });
  }
};

/**
 * DELETE /api/admin/usuarios/:id
 */
const eliminarUsuario = async (
  req,
  res
) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const idUsuario =
      obtenerIdValido(
        req.params.id
      );

    const idAdministrador = Number(
      req.usuario?.id_usuario
    );

    if (!idUsuario) {
      return res.status(400).json({
        mensaje:
          "El identificador del usuario no es válido",
      });
    }

    if (
      idUsuario === idAdministrador
    ) {
      return res.status(400).json({
        mensaje:
          "No puedes eliminar tu propia cuenta",
      });
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    transaccionIniciada = true;

    const [usuarios] =
      await connection.query(
        `
        SELECT
          id_usuario,
          nombre,
          rol
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        FOR UPDATE
        `,
        [idUsuario]
      );

    if (
      usuarios.length === 0
    ) {
      await connection.rollback();

      transaccionIniciada = false;

      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    if (
      usuarios[0].rol === "admin"
    ) {
      await connection.rollback();

      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "No puedes eliminar una cuenta de administrador desde este módulo",
      });
    }

    await connection.query(
      `
      DELETE FROM usuarios
      WHERE id_usuario = ?
      `,
      [idUsuario]
    );

    await connection.commit();

    transaccionIniciada = false;

    return res.status(200).json({
      mensaje:
        "Usuario eliminado correctamente",
    });
  } catch (error) {
    if (
      connection &&
      transaccionIniciada
    ) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Error al revertir eliminación:",
          rollbackError
        );
      }
    }

    console.error(
      "Error al eliminar usuario:",
      error
    );

    if (
      error.code ===
      "ER_ROW_IS_REFERENCED_2"
    ) {
      return res.status(409).json({
        mensaje:
          "No se puede eliminar este usuario porque tiene información relacionada. Puedes bloquearlo en su lugar.",
      });
    }

    return res.status(500).json({
      mensaje:
        "Error al eliminar usuario",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

module.exports = {
  obtenerUsuarios,
  obtenerUsuario,
  actualizarUsuario,
  bloquearUsuario,
  activarUsuario,
  eliminarUsuario,
  obtenerEstadisticasUsuarios,
};