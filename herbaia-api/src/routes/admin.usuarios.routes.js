const express = require("express");

const router = express.Router();

const {
  obtenerUsuarios,
  obtenerUsuario,
  actualizarUsuario,
  bloquearUsuario,
  activarUsuario,
  eliminarUsuario,
  obtenerEstadisticasUsuarios,
} = require(
  "../controllers/admin.usuarios.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

/**
 * Middleware local para permitir
 * únicamente administradores.
 */
const verificarAdministrador = (
  req,
  res,
  next
) => {
  const rol =
    req.usuario?.rol;

  if (!req.usuario) {
    return res.status(401).json({
      mensaje:
        "Debes iniciar sesión",
    });
  }

  if (rol !== "admin") {
    return res.status(403).json({
      mensaje:
        "No tienes permisos para acceder a este módulo",
    });
  }

  next();
};

/**
 * Todas las rutas de este archivo
 * requieren sesión y rol administrador.
 */
router.use(
  verificarToken,
  verificarAdministrador
);

/**
 * GET /api/admin/usuarios/estadisticas
 *
 * Obtiene las estadísticas generales
 * de las cuentas registradas.
 */
router.get(
  "/estadisticas",
  obtenerEstadisticasUsuarios
);

/**
 * GET /api/admin/usuarios
 *
 * Lista los usuarios y permite filtros
 * por búsqueda, rol y estado.
 */
router.get(
  "/",
  obtenerUsuarios
);

/**
 * GET /api/admin/usuarios/:id
 *
 * Obtiene el detalle de un usuario.
 */
router.get(
  "/:id",
  obtenerUsuario
);

/**
 * PUT /api/admin/usuarios/:id
 *
 * Actualiza nombre, email,
 * rol y estado.
 */
router.put(
  "/:id",
  actualizarUsuario
);

/**
 * PUT /api/admin/usuarios/:id/bloquear
 *
 * Bloquea la cuenta seleccionada.
 */
router.put(
  "/:id/bloquear",
  bloquearUsuario
);

/**
 * PUT /api/admin/usuarios/:id/activar
 *
 * Reactiva la cuenta seleccionada.
 */
router.put(
  "/:id/activar",
  activarUsuario
);

/**
 * DELETE /api/admin/usuarios/:id
 *
 * Elimina la cuenta seleccionada.
 */
router.delete(
  "/:id",
  eliminarUsuario
);

module.exports = router;