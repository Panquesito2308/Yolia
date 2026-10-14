const express = require("express");

const router = express.Router();

const {
  obtenerConfiguracionPublica,
} = require(
  "../controllers/configuracion.controller"
);

router.get(
  "/",
  obtenerConfiguracionPublica
);

module.exports = router;