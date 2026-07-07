const express = require("express");
const router = express.Router();

const {
  listarPendientes,
  revisarPlanta,
} = require("../controllers/investigador.controller");

const { verificarToken, permitirRoles } = require("../middlewares/auth.middleware");

router.get(
  "/revisiones",
  verificarToken,
  permitirRoles("investigador", "admin"),
  listarPendientes
);

router.post(
  "/revisiones/:id",
  verificarToken,
  permitirRoles("investigador", "admin"),
  revisarPlanta
);

module.exports = router;