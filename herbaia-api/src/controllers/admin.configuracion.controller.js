const pool = require("../config/db");

const ESTADOS_VALIDOS = [
  "activo",
  "mantenimiento",
  "inactivo",
];

const CONFIGURACION_PREDETERMINADA = {
  nombre_plataforma: "Yolia",
  estado_sistema: "activo",
  premium_activo: 1,
  notificaciones_revision: 1,
  advertencia_medica:
    "La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.",
};

const limpiarTexto = (valor) => {
  if (typeof valor !== "string") {
    return "";
  }

  return valor.trim();
};

const convertirBooleano = (valor) => {
  if (
    valor === true ||
    valor === 1 ||
    valor === "1" ||
    valor === "true"
  ) {
    return 1;
  }

  return 0;
};

/* =====================================================
   ASEGURAR CONFIGURACIÓN
===================================================== */

const asegurarConfiguracion = async (
  conexion = pool
) => {
  const [filas] = await conexion.query(`
    SELECT
      id_configuracion,
      nombre_plataforma,
      estado_sistema,
      premium_activo,
      notificaciones_revision,
      advertencia_medica,
      created_at,
      updated_at
    FROM configuracion_sistema
    ORDER BY id_configuracion ASC
    LIMIT 1
  `);

  if (filas.length > 0) {
    return filas[0];
  }

  const [resultado] = await conexion.query(
    `
    INSERT INTO configuracion_sistema (
      nombre_plataforma,
      estado_sistema,
      premium_activo,
      notificaciones_revision,
      advertencia_medica
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      CONFIGURACION_PREDETERMINADA
        .nombre_plataforma,

      CONFIGURACION_PREDETERMINADA
        .estado_sistema,

      CONFIGURACION_PREDETERMINADA
        .premium_activo,

      CONFIGURACION_PREDETERMINADA
        .notificaciones_revision,

      CONFIGURACION_PREDETERMINADA
        .advertencia_medica,
    ]
  );

  const [configuracionCreada] =
    await conexion.query(
      `
      SELECT
        id_configuracion,
        nombre_plataforma,
        estado_sistema,
        premium_activo,
        notificaciones_revision,
        advertencia_medica,
        created_at,
        updated_at
      FROM configuracion_sistema
      WHERE id_configuracion = ?
      LIMIT 1
      `,
      [resultado.insertId]
    );

  return configuracionCreada[0];
};

/* =====================================================
   FORMATEAR RESPUESTA
===================================================== */

const formatearConfiguracion = (
  configuracion
) => {
  return {
    nombre_plataforma:
      configuracion.nombre_plataforma,

    estado_sistema:
      configuracion.estado_sistema,

    premium_activo:
      Number(
        configuracion.premium_activo
      ) === 1,

    notificaciones_revision:
      Number(
        configuracion
          .notificaciones_revision
      ) === 1,

    advertencia_medica:
      configuracion.advertencia_medica,
  };
};

/* =====================================================
   GET /api/admin/configuracion
===================================================== */

const obtenerConfiguracion = async (
  req,
  res
) => {
  try {
    const configuracion =
      await asegurarConfiguracion();

    return res.status(200).json({
      configuracion:
        formatearConfiguracion(
          configuracion
        ),
    });
  } catch (error) {
    console.error(
      "Error al obtener configuración:",
      error
    );

    return res.status(500).json({
      mensaje:
        error.sqlMessage ||
        error.message ||
        "No se pudo obtener la configuración.",
    });
  }
};

/* =====================================================
   PUT /api/admin/configuracion
===================================================== */

const actualizarConfiguracion = async (
  req,
  res
) => {
  try {
    const nombrePlataforma =
      limpiarTexto(
        req.body?.nombre_plataforma
      );

    const estadoSistema =
      limpiarTexto(
        req.body?.estado_sistema
      ).toLowerCase();

    const premiumActivo =
      convertirBooleano(
        req.body?.premium_activo
      );

    const notificacionesRevision =
      convertirBooleano(
        req.body
          ?.notificaciones_revision
      );

    const advertenciaMedica =
      limpiarTexto(
        req.body?.advertencia_medica
      );

    if (!nombrePlataforma) {
      return res.status(400).json({
        mensaje:
          "El nombre de la plataforma es obligatorio.",
      });
    }

    if (
      nombrePlataforma.length < 3 ||
      nombrePlataforma.length > 100
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre debe tener entre 3 y 100 caracteres.",
      });
    }

    if (
      !ESTADOS_VALIDOS.includes(
        estadoSistema
      )
    ) {
      return res.status(400).json({
        mensaje:
          "El estado del sistema no es válido.",
      });
    }

    if (
      advertenciaMedica.length < 30 ||
      advertenciaMedica.length > 1000
    ) {
      return res.status(400).json({
        mensaje:
          "La advertencia médica debe tener entre 30 y 1000 caracteres.",
      });
    }

    const configuracionActual =
      await asegurarConfiguracion();

    await pool.query(
      `
      UPDATE configuracion_sistema
      SET
        nombre_plataforma = ?,
        estado_sistema = ?,
        premium_activo = ?,
        notificaciones_revision = ?,
        advertencia_medica = ?,
        updated_at = NOW()
      WHERE id_configuracion = ?
      `,
      [
        nombrePlataforma,
        estadoSistema,
        premiumActivo,
        notificacionesRevision,
        advertenciaMedica,
        configuracionActual
          .id_configuracion,
      ]
    );

    const [filas] =
      await pool.query(
        `
        SELECT
          id_configuracion,
          nombre_plataforma,
          estado_sistema,
          premium_activo,
          notificaciones_revision,
          advertencia_medica,
          created_at,
          updated_at
        FROM configuracion_sistema
        WHERE id_configuracion = ?
        LIMIT 1
        `,
        [
          configuracionActual
            .id_configuracion,
        ]
      );

    return res.status(200).json({
      mensaje:
        "Configuración guardada correctamente.",

      configuracion:
        formatearConfiguracion(
          filas[0]
        ),
    });
  } catch (error) {
    console.error(
      "Error al actualizar configuración:",
      error
    );

    return res.status(500).json({
      mensaje:
        error.sqlMessage ||
        error.message ||
        "No se pudo guardar la configuración.",
    });
  }
};

module.exports = {
  obtenerConfiguracion,
  actualizarConfiguracion,
  asegurarConfiguracion,
  formatearConfiguracion,
};