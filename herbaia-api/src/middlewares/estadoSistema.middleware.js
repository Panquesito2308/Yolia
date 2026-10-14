const pool = require(
  "../config/db"
);

const obtenerEstadoSistema =
  async () => {
    const [filas] =
      await pool.query(
        `
        SELECT
          estado_sistema
        FROM configuracion_sistema
        ORDER BY id_configuracion ASC
        LIMIT 1
        `
      );

    return (
      filas[0]
        ?.estado_sistema ||
      "activo"
    );
  };

const verificarEstadoSistema =
  async (
    req,
    res,
    next
  ) => {
    try {
      const estadoSistema =
        await obtenerEstadoSistema();

      /*
       * Las rutas administrativas
       * quedan montadas antes de este
       * middleware en app.js.
       */

      if (
        estadoSistema ===
        "mantenimiento"
      ) {
        return res.status(503).json({
          codigo:
            "SISTEMA_MANTENIMIENTO",

          estado_sistema:
            "mantenimiento",

          mensaje:
            "Yolia se encuentra temporalmente en mantenimiento.",
        });
      }

      if (
        estadoSistema ===
        "inactivo"
      ) {
        return res.status(503).json({
          codigo:
            "SISTEMA_INACTIVO",

          estado_sistema:
            "inactivo",

          mensaje:
            "Yolia no se encuentra disponible temporalmente.",
        });
      }

      return next();
    } catch (error) {
      console.error(
        "Error al verificar el estado del sistema:",
        error
      );

      /*
       * Si ocurre un problema al leer
       * la configuración, dejamos pasar
       * la petición para no derribar
       * toda la API.
       */
      return next();
    }
  };

module.exports = {
  verificarEstadoSistema,
  obtenerEstadoSistema,
};