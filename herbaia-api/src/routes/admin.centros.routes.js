const express = require("express");
const router = express.Router();

const {
  obtenerCentros,
  crearCentro,
  actualizarCentro,
  cambiarEstadoCentro,
} = require("../controllers/admin.centros.controller");

const {
  verificarToken,
  permitirRoles,
} = require("../middlewares/auth.middleware");

router.use(verificarToken);
router.use(permitirRoles("admin"));

router.get("/", obtenerCentros);

router.post("/", crearCentro);

router.put("/:id", actualizarCentro);

router.patch(
  "/:id/estado",
  cambiarEstadoCentro
);

module.exports = router;