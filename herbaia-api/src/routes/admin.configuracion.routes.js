const express = require("express");

const router = express.Router();

const {
  obtenerConfiguracion,
  actualizarConfiguracion,
} = require(
  "../controllers/admin.configuracion.controller"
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
        "Debes iniciar sesión.",
    });
  }

  if (
    req.usuario.rol !== "admin"
  ) {
    return res.status(403).json({
      mensaje:
        "No tienes permisos de administrador.",
    });
  }

  next();
};

router.use(
  verificarToken,
  verificarAdministrador
);

router.get(
  "/",
  obtenerConfiguracion
);

router.put(
  "/",
  actualizarConfiguracion
);

module.exports = router;