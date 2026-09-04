const express = require("express");

const router = express.Router();

const {
  obtenerNotificaciones,
  marcarComoLeida,
  marcarTodasComoLeidas,
  eliminarNotificacion,
} = require(
  "../controllers/notificaciones.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

router.use(verificarToken);

/**
 * GET /api/notificaciones
 */
router.get(
  "/",
  obtenerNotificaciones
);

/**
 * PUT /api/notificaciones/leer-todas
 */
router.put(
  "/leer-todas",
  marcarTodasComoLeidas
);

/**
 * PUT /api/notificaciones/:id/leida
 */
router.put(
  "/:id/leida",
  marcarComoLeida
);

/**
 * DELETE /api/notificaciones/:id
 */
router.delete(
  "/:id",
  eliminarNotificacion
);

module.exports = router;