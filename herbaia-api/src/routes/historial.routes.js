const express = require("express");
const router = express.Router();

const {
  obtenerHistorial,
  registrarHistorial,
  eliminarHistorial,
  vaciarHistorial,
} = require(
  "../controllers/historial.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

/* Obtener historial */
router.get(
  "/",
  verificarToken,
  obtenerHistorial
);

/* Registrar planta escaneada */
router.post(
  "/",
  verificarToken,
  registrarHistorial
);

/* Eliminar registro individual */
router.delete(
  "/:id",
  verificarToken,
  eliminarHistorial
);

/* Vaciar todo el historial */
router.delete(
  "/",
  verificarToken,
  vaciarHistorial
);

module.exports = router;