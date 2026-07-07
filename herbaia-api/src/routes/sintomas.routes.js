const express = require("express");
const router = express.Router();

const { listarSintomas } = require("../controllers/sintomas.controller");

router.get("/", listarSintomas);

module.exports = router;