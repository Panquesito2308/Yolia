const express = require("express");

const router = express.Router();

const {
  listarPendientes,
  revisarPlanta,
  obtenerDashboard,
  obtenerHistorial,
  obtenerPerfil,
  actualizarPerfil,
  actualizarAvatar,
} = require("../controllers/investigador.controller");

const {
  verificarToken,
  permitirRoles,
} = require("../middlewares/auth.middleware");

const subirAvatar = require(
  "../middlewares/avatar.middleware"
);

/**
 * GET /api/investigador/dashboard
 */
router.get(
  "/dashboard",
  verificarToken,
  permitirRoles("investigador", "admin"),
  obtenerDashboard
);

/**
 * GET /api/investigador/revisiones
 */
router.get(
  "/revisiones",
  verificarToken,
  permitirRoles("investigador", "admin"),
  listarPendientes
);

/**
 * POST /api/investigador/revisiones/:id
 */
router.post(
  "/revisiones/:id",
  verificarToken,
  permitirRoles("investigador", "admin"),
  revisarPlanta
);

/**
 * GET /api/investigador/historial
 */
router.get(
  "/historial",
  verificarToken,
  permitirRoles("investigador", "admin"),
  obtenerHistorial
);

/**
 * GET /api/investigador/perfil
 */
router.get(
  "/perfil",
  verificarToken,
  permitirRoles("investigador", "admin"),
  obtenerPerfil
);

/**
 * PUT /api/investigador/perfil
 */
router.put(
  "/perfil",
  verificarToken,
  permitirRoles("investigador", "admin"),
  actualizarPerfil
);

/**
 * PUT /api/investigador/avatar
 */
router.put(
  "/avatar",
  verificarToken,
  permitirRoles("investigador", "admin"),
  subirAvatar.single("avatar"),
  actualizarAvatar
);

module.exports = router;