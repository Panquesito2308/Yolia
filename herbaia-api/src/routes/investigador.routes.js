const express = require("express");
const router = express.Router();
const {
  listarPendientes, revisarPlanta, obtenerDashboard, obtenerHistorial,
  obtenerPerfil, actualizarPerfil, actualizarAvatar,
  obtenerPlantaInvestigador, actualizarPlantaInvestigador,
} = require("../controllers/investigador.controller");
const { verificarToken, permitirRoles } = require("../middlewares/auth.middleware");
const subirAvatar = require("../middlewares/avatar.middleware");
const acceso = [verificarToken, permitirRoles("investigador", "admin")];
router.get("/dashboard", ...acceso, obtenerDashboard);
router.get("/revisiones", ...acceso, listarPendientes);
router.post("/revisiones/:id", ...acceso, revisarPlanta);
router.get("/plantas/:id", ...acceso, obtenerPlantaInvestigador);
router.patch("/plantas/:id", ...acceso, actualizarPlantaInvestigador);
router.get("/historial", ...acceso, obtenerHistorial);
router.get("/perfil", ...acceso, obtenerPerfil);
router.put("/perfil", ...acceso, actualizarPerfil);
router.put("/avatar", ...acceso, subirAvatar.single("avatar"), actualizarAvatar);
module.exports = router;
