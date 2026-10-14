const express = require("express");

const router = express.Router();

const {
  obtenerEstadisticasSuscripciones,
  obtenerSuscripciones,
  obtenerSuscripcion,
  actualizarEstadoSuscripcion,
  actualizarRenovacion,
} = require(
  "../controllers/admin.suscripciones.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

const verificarAdministrador = (
  req,
  res,
  next
) => {
  if (!req.usuario) {
    return res.status(401).json({
      mensaje:
        "Debes iniciar sesión",
    });
  }

  if (
    req.usuario.rol !== "admin"
  ) {
    return res.status(403).json({
      mensaje:
        "No tienes permisos de administrador",
    });
  }

  next();
};

router.use(
  verificarToken,
  verificarAdministrador
);

router.get(
  "/estadisticas",
  obtenerEstadisticasSuscripciones
);

router.get(
  "/",
  obtenerSuscripciones
);

router.get(
  "/:id",
  obtenerSuscripcion
);

router.put(
  "/:id/estado",
  actualizarEstadoSuscripcion
);

router.put(
  "/:id/renovacion",
  actualizarRenovacion
);

module.exports = router;