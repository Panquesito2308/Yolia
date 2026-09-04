const express = require("express");

const router = express.Router();

const {
  listarPlanes,
  obtenerMiSuscripcion,
  obtenerMisPagos,
  crearSuscripcion,
  cancelarSuscripcion,
  reactivarSuscripcion,
  crearPortalCliente,
} = require(
  "../controllers/premium.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

router.get(
  "/planes",
  listarPlanes
);

router.get(
  "/mi-suscripcion",
  verificarToken,
  obtenerMiSuscripcion
);

router.get(
  "/mis-pagos",
  verificarToken,
  obtenerMisPagos
);

router.post(
  "/crear-suscripcion",
  verificarToken,
  crearSuscripcion
);

router.put(
  "/cancelar",
  verificarToken,
  cancelarSuscripcion
);

router.put(
  "/reactivar",
  verificarToken,
  reactivarSuscripcion
);

router.post(
  "/portal",
  verificarToken,
  crearPortalCliente
);

module.exports = router;