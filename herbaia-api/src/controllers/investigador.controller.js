const fs = require("fs");
const path = require("path");

const pool = require("../config/db");

const {
  notificarRol,
} = require("../utils/notificaciones");

/**
 * Convierte un valor en texto limpio.
 */
const limpiarTexto = (valor) => {
  if (typeof valor !== "string") {
    return "";
  }

  return valor.trim();
};

/**
 * GET /api/investigador/revisiones
 *
 * Lista todas las plantas pendientes de revisión.
 */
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

        GROUP_CONCAT(
          DISTINCT c.nombre
          ORDER BY c.nombre
          SEPARATOR ', '
        ) AS categoria

      FROM plantas p

      LEFT JOIN plantas_categorias pc
        ON pc.id_planta = p.id_planta

      LEFT JOIN categorias c
        ON c.id_categoria = pc.id_categoria

      WHERE p.estado_revision = 'pendiente_revision'

      GROUP BY
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.indicaciones,
        p.beneficios,
        p.nivel_evidencia,
        p.imagen_principal,
        p.estado_revision

      ORDER BY p.id_planta DESC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error(
      "Error al listar plantas pendientes:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Error al listar las plantas pendientes de revisión",
    });
  }
};

/**
 * POST /api/investigador/revisiones/:id
 *
 * Registra la decisión del investigador,
 * actualiza la planta y notifica al administrador.
 */
const revisarPlanta = async (req, res) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const idPlanta = Number(req.params.id);

    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    const decision = limpiarTexto(
      req.body?.decision
    ).toLowerCase();

    const observaciones = limpiarTexto(
      req.body?.observaciones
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
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El identificador de la planta no es válido",
      });
    }

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    if (
      !["aprobada", "rechazada"].includes(
        decision
      )
    ) {
      return res.status(400).json({
        mensaje:
          "La decisión debe ser aprobada o rechazada",
      });
    }

    if (
      decision === "rechazada" &&
      observaciones.length < 10
    ) {
      return res.status(400).json({
        mensaje:
          "Debes explicar el motivo del rechazo con al menos 10 caracteres",
      });
    }

    if (observaciones.length > 1000) {
      return res.status(400).json({
        mensaje:
          "Las observaciones no pueden superar los 1000 caracteres",
      });
    }

    if (
      idCentro !== null &&
      (!Number.isInteger(idCentro) ||
        idCentro <= 0)
    ) {
      return res.status(400).json({
        mensaje:
          "El centro de investigación no es válido",
      });
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transaccionIniciada = true;

    const [plantas] =
      await connection.query(
        `
        SELECT
          id_planta,
          nombre_comun,
          estado_revision
        FROM plantas
        WHERE id_planta = ?
        LIMIT 1
        FOR UPDATE
        `,
        [idPlanta]
      );

    if (plantas.length === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    const planta = plantas[0];

    if (
      planta.estado_revision !==
      "pendiente_revision"
    ) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(409).json({
        mensaje:
          "Esta planta ya fue revisada o ya no se encuentra pendiente",
      });
    }

    if (idCentro !== null) {
      const [centros] =
        await connection.query(
          `
          SELECT id_centro
          FROM centros_investigacion
          WHERE id_centro = ?
          LIMIT 1
          `,
          [idCentro]
        );

      if (centros.length === 0) {
        await connection.rollback();
        transaccionIniciada = false;

        return res.status(404).json({
          mensaje:
            "El centro de investigación seleccionado no existe",
        });
      }
    }

    const [investigadores] =
      await connection.query(
        `
        SELECT
          nombre
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        `,
        [idInvestigador]
      );

    const nombreInvestigador =
      investigadores[0]?.nombre ||
      "Un investigador";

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
        idPlanta,
        idInvestigador,
        idCentro,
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
        fecha_aprobacion =
          CASE
            WHEN ? = 'aprobada'
              THEN NOW()
            ELSE NULL
          END,
        observaciones_revision = ?
      WHERE id_planta = ?
      `,
      [
        decision,
        decision === "aprobada"
          ? idInvestigador
          : null,
        decision,
        observaciones || null,
        idPlanta,
      ]
    );

    await notificarRol({
      rol: "admin",

      titulo:
        decision === "aprobada"
          ? "Planta aprobada"
          : "Planta rechazada",

      mensaje:
        decision === "aprobada"
          ? `${nombreInvestigador} aprobó la planta "${planta.nombre_comun}".`
          : `${nombreInvestigador} rechazó la planta "${planta.nombre_comun}".`,

      tipo: "revision",

      prioridad:
        decision === "aprobada"
          ? "normal"
          : "alta",

      url: "/admin/revisiones",

      connection,
    });

    await connection.commit();
    transaccionIniciada = false;

    return res.status(200).json({
      mensaje:
        decision === "aprobada"
          ? `${planta.nombre_comun} fue aprobada correctamente`
          : `${planta.nombre_comun} fue rechazada correctamente`,

      revision: {
        id_planta: idPlanta,
        nombre_comun:
          planta.nombre_comun,
        decision,
        observaciones:
          observaciones || null,
      },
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
          "Error al revertir la transacción:",
          rollbackError
        );
      }
    }

    console.error(
      "Error al revisar planta:",
      error
    );

    return res.status(500).json({
      mensaje:
        "Ocurrió un error al registrar la revisión",

      error:
        process.env.NODE_ENV ===
        "development"
          ? error.message
          : undefined,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

/**
 * GET /api/investigador/dashboard
 */
const obtenerDashboard = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    const [
      [pendientesRows],
      [aprobadasRows],
      [rechazadasRows],
      [totalRows],
      [actividadReciente],
      [ultimasPendientes],
    ] = await Promise.all([
      pool.query(`
        SELECT COUNT(*) AS total
        FROM plantas
        WHERE estado_revision = 'pendiente_revision'
      `),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
          AND estado = 'aprobada'
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
          AND estado = 'rechazada'
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT
          r.id_revision,
          r.estado,
          r.observaciones,
          r.fecha_revision,
          p.id_planta,
          p.nombre_comun,
          p.nombre_cientifico
        FROM revisiones_plantas r
        INNER JOIN plantas p
          ON p.id_planta = r.id_planta
        WHERE r.id_investigador = ?
        ORDER BY r.fecha_revision DESC
        LIMIT 5
        `,
        [idInvestigador]
      ),

      pool.query(`
        SELECT
          p.id_planta,
          p.nombre_comun,
          p.nombre_cientifico,
          p.imagen_principal,
          p.nivel_evidencia,

          GROUP_CONCAT(
            DISTINCT c.nombre
            ORDER BY c.nombre
            SEPARATOR ', '
          ) AS categoria

        FROM plantas p

        LEFT JOIN plantas_categorias pc
          ON pc.id_planta = p.id_planta

        LEFT JOIN categorias c
          ON c.id_categoria = pc.id_categoria

        WHERE p.estado_revision = 'pendiente_revision'

        GROUP BY
          p.id_planta,
          p.nombre_comun,
          p.nombre_cientifico,
          p.imagen_principal,
          p.nivel_evidencia

        ORDER BY p.id_planta DESC
        LIMIT 4
      `),
    ]);

    return res.status(200).json({
      estadisticas: {
        pendientes:
          Number(pendientesRows[0]?.total) || 0,

        aprobadas:
          Number(aprobadasRows[0]?.total) || 0,

        rechazadas:
          Number(rechazadasRows[0]?.total) || 0,

        misRevisiones:
          Number(totalRows[0]?.total) || 0,
      },

      actividadReciente,
      ultimasPendientes,
    });
  } catch (error) {
    console.error(
      "Error al cargar dashboard del investigador:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo cargar el dashboard del investigador",
    });
  }
};

/**
 * GET /api/investigador/historial
 */
const obtenerHistorial = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    const [historial] = await pool.query(
      `
      SELECT
        r.id_revision,
        r.id_planta,
        r.id_investigador,
        r.id_centro,
        r.estado,
        r.observaciones,
        r.fecha_revision,

        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.indicaciones,
        p.beneficios,
        p.nivel_evidencia,
        p.imagen_principal,
        p.estado_revision,

        ci.nombre AS centro_investigacion,

        GROUP_CONCAT(
          DISTINCT c.nombre
          ORDER BY c.nombre
          SEPARATOR ', '
        ) AS categoria

      FROM revisiones_plantas r

      INNER JOIN plantas p
        ON p.id_planta = r.id_planta

      LEFT JOIN centros_investigacion ci
        ON ci.id_centro = r.id_centro

      LEFT JOIN plantas_categorias pc
        ON pc.id_planta = p.id_planta

      LEFT JOIN categorias c
        ON c.id_categoria = pc.id_categoria

      WHERE r.id_investigador = ?

      GROUP BY
        r.id_revision,
        r.id_planta,
        r.id_investigador,
        r.id_centro,
        r.estado,
        r.observaciones,
        r.fecha_revision,
        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.indicaciones,
        p.beneficios,
        p.nivel_evidencia,
        p.imagen_principal,
        p.estado_revision,
        ci.nombre

      ORDER BY r.fecha_revision DESC
      `,
      [idInvestigador]
    );

    return res.status(200).json(historial);
  } catch (error) {
    console.error(
      "Error al obtener historial del investigador:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo cargar el historial de revisiones",
    });
  }
};

/**
 * GET /api/investigador/perfil
 *
 * Devuelve la información personal,
 * estadísticas y actividad reciente.
 */
const obtenerPerfil = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    const [
      [usuarios],
      [totalRows],
      [aprobadasRows],
      [rechazadasRows],
      [actividadReciente],
    ] = await Promise.all([
      pool.query(
        `
        SELECT
          u.id_usuario,
          u.nombre,
          u.email,
          u.telefono,
          u.avatar,
          u.rol,
          u.id_centro,
        u.fecha_registro,
          u.updated_at,
          ci.nombre AS centro_investigacion
        FROM usuarios u
        LEFT JOIN centros_investigacion ci
          ON ci.id_centro = u.id_centro
        WHERE u.id_usuario = ?
        LIMIT 1
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
          AND estado = 'aprobada'
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT COUNT(*) AS total
        FROM revisiones_plantas
        WHERE id_investigador = ?
          AND estado = 'rechazada'
        `,
        [idInvestigador]
      ),

      pool.query(
        `
        SELECT
          r.id_revision,
          r.estado,
          r.observaciones,
          r.fecha_revision,
          p.id_planta,
          p.nombre_comun,
          p.nombre_cientifico
        FROM revisiones_plantas r
        INNER JOIN plantas p
          ON p.id_planta = r.id_planta
        WHERE r.id_investigador = ?
        ORDER BY r.fecha_revision DESC
        LIMIT 6
        `,
        [idInvestigador]
      ),
    ]);

    if (usuarios.length === 0) {
      return res.status(404).json({
        mensaje:
          "No se encontró el perfil del investigador",
      });
    }

    const usuario = usuarios[0];

    const total =
      Number(totalRows[0]?.total) || 0;

    const aprobadas =
      Number(aprobadasRows[0]?.total) || 0;

    const rechazadas =
      Number(rechazadasRows[0]?.total) || 0;

    const porcentajeAprobacion =
      total > 0
        ? Math.round(
            (aprobadas / total) * 100
          )
        : 0;

    return res.status(200).json({
      perfil: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        email: usuario.email,
        telefono: usuario.telefono,
        avatar: usuario.avatar,
        rol: usuario.rol,
        id_centro: usuario.id_centro,

        centro_investigacion:
          usuario.centro_investigacion,

        fecha_registro: usuario.fecha_registro,
        updated_at: usuario.updated_at,
      },

      estadisticas: {
        total,
        aprobadas,
        rechazadas,
        porcentajeAprobacion,
      },

      actividadReciente,
    });
  } catch (error) {
    console.error(
      "Error al obtener perfil del investigador:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo cargar el perfil del investigador",
    });
  }
};

/**
 * PUT /api/investigador/perfil
 *
 * Permite actualizar el nombre y teléfono.
 * El email, rol y centro no se modifican aquí.
 */
const actualizarPerfil = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    const nombre = limpiarTexto(
      req.body?.nombre
    );

    const telefono = limpiarTexto(
      req.body?.telefono
    );

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    if (nombre.length < 3) {
      return res.status(400).json({
        mensaje:
          "El nombre debe tener al menos 3 caracteres",
      });
    }

    if (nombre.length > 120) {
      return res.status(400).json({
        mensaje:
          "El nombre no puede superar los 120 caracteres",
      });
    }

    if (
      telefono &&
      !/^[0-9+\-\s()]{7,20}$/.test(
        telefono
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El número de teléfono no es válido",
      });
    }

    const [resultado] = await pool.query(
      `
      UPDATE usuarios
      SET
        nombre = ?,
        telefono = ?,
        updated_at = NOW()
      WHERE id_usuario = ?
        AND rol IN ('investigador', 'admin')
      `,
      [
        nombre,
        telefono || null,
        idInvestigador,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje:
          "No se encontró el perfil que deseas actualizar",
      });
    }

    const [usuarios] = await pool.query(
      `
      SELECT
        u.id_usuario,
        u.nombre,
        u.email,
        u.telefono,
        u.avatar,
        u.rol,
        u.id_centro,
        u.fecha_registro,
        u.updated_at,
        ci.nombre AS centro_investigacion
      FROM usuarios u
      LEFT JOIN centros_investigacion ci
        ON ci.id_centro = u.id_centro
      WHERE u.id_usuario = ?
      LIMIT 1
      `,
      [idInvestigador]
    );

    return res.status(200).json({
      mensaje:
        "Perfil actualizado correctamente",

      perfil: usuarios[0],
    });
  } catch (error) {
    console.error(
      "Error al actualizar perfil del investigador:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo actualizar el perfil del investigador",
    });
  }
};

/**
 * PUT /api/investigador/avatar
 *
 * Actualiza la fotografía de perfil.
 */
const actualizarAvatar = async (req, res) => {
  try {
    const idInvestigador = Number(
      req.usuario?.id_usuario
    );

    if (
      !Number.isInteger(idInvestigador) ||
      idInvestigador <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al investigador",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        mensaje:
          "Debes seleccionar una imagen",
      });
    }

    const [usuarios] =
      await pool.query(
        `
        SELECT avatar
        FROM usuarios
        WHERE id_usuario = ?
        LIMIT 1
        `,
        [idInvestigador]
      );

    if (usuarios.length === 0) {
      if (
        req.file.path &&
        fs.existsSync(req.file.path)
      ) {
        fs.unlinkSync(req.file.path);
      }

      return res.status(404).json({
        mensaje:
          "No se encontró el usuario",
      });
    }

    const avatarAnterior =
      usuarios[0].avatar;

    const rutaAvatar =
      `uploads/avatars/${req.file.filename}`;

    await pool.query(
      `
      UPDATE usuarios
      SET
        avatar = ?,
        updated_at = NOW()
      WHERE id_usuario = ?
      `,
      [
        rutaAvatar,
        idInvestigador,
      ]
    );

    if (avatarAnterior) {
      const nombreAnterior =
        avatarAnterior.replace(
          /^\/+/,
          ""
        );

      const rutaAnterior =
        path.join(
          __dirname,
          "../../",
          nombreAnterior
        );

      if (fs.existsSync(rutaAnterior)) {
        fs.unlinkSync(rutaAnterior);
      }
    }

    return res.status(200).json({
      mensaje:
        "Foto de perfil actualizada correctamente",

      avatar: rutaAvatar,
    });
  } catch (error) {
    if (
      req.file?.path &&
      fs.existsSync(req.file.path)
    ) {
      fs.unlinkSync(req.file.path);
    }

    console.error(
      "Error al actualizar avatar:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo actualizar la foto de perfil",
    });
  }
};

module.exports = {
  listarPendientes,
  revisarPlanta,
  obtenerDashboard,
  obtenerHistorial,
  obtenerPerfil,
  actualizarPerfil,
  actualizarAvatar,
};