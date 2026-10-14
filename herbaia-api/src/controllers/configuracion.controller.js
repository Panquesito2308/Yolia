const pool = require("../config/db");

const CONFIGURACION_PREDETERMINADA = {
  nombre_plataforma: "Yolia",
  estado_sistema: "activo",
  premium_activo: true,
  notificaciones_revision: true,
  advertencia_medica:
    "La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.",
};

const obtenerConfiguracionPublica =
  async (req, res) => {
    try {
      const [filas] =
        await pool.query(
          `
          SELECT
            nombre_plataforma,
            estado_sistema,
            premium_activo,
            notificaciones_revision,
            advertencia_medica
          FROM configuracion_sistema
          ORDER BY id_configuracion ASC
          LIMIT 1
          `
        );

      if (
        filas.length === 0
      ) {
        return res.status(200).json(
          CONFIGURACION_PREDETERMINADA
        );
      }

      const configuracion =
        filas[0];

      return res.status(200).json({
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
      });
    } catch (error) {
      console.error(
        "Error al obtener configuración pública:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "No se pudo obtener la configuración pública.",
      });
    }
  };

module.exports = {
  obtenerConfiguracionPublica,
};