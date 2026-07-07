const express = require("express");
const router = express.Router();

const {
  obtenerPlantas,
  obtenerPlantaPorId,
} = require("../controllers/plantas.controller");

router.get("/", obtenerPlantas);
router.get("/:id", obtenerPlantaPorId);

module.exports = router;