const express = require("express");
const router = express.Router();

const {
  obtenerCentros,
} = require("../controllers/centros.controller");

router.get("/", obtenerCentros);

module.exports = router;