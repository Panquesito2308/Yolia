const express = require("express");
const router = express.Router();

const {
  obtenerDashboardAdmin,
} = require("../controllers/admin.dashboard.controller");

const {
  verificarToken,
  permitirRoles,
} = require("../middlewares/auth.middleware");

router.get(
  "/",
  verificarToken,
  permitirRoles("admin"),
  obtenerDashboardAdmin
);

module.exports = router;