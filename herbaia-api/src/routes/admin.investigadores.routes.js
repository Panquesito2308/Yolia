
const express = require("express");
const router = express.Router();

const {
  obtenerInvestigadores,
  asignarCentro,
} = require("../controllers/admin.investigadores.controller");

const {
  verificarToken,
  permitirRoles,
} = require("../middlewares/auth.middleware");

router.use(verificarToken);
router.use(permitirRoles("admin"));

router.get("/", obtenerInvestigadores);

router.put("/:id/centro", asignarCentro);

module.exports = router;