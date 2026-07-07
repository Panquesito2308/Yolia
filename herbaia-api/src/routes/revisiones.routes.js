const express = require("express");
const router = express.Router();

const {
  obtenerHistorialRevisiones
} = require("../controllers/revisiones.controller");

const {
  verificarToken,
  permitirRoles
} = require("../middlewares/auth.middleware");

router.get(
  "/",
  verificarToken,
  permitirRoles("admin", "investigador"),
  obtenerHistorialRevisiones
);

module.exports = router;