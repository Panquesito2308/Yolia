const express = require("express");

const router =
  express.Router();

const {
  obtenerFavoritos,
  agregarFavorito,
  eliminarFavorito,
  verificarFavorito,
} = require(
  "../controllers/favoritos.controller"
);

const {
  verificarToken,
} = require(
  "../middlewares/auth.middleware"
);

router.get(
  "/",
  verificarToken,
  obtenerFavoritos
);

router.post(
  "/",
  verificarToken,
  agregarFavorito
);

router.get(
  "/verificar/:id_planta",
  verificarToken,
  verificarFavorito
);

router.delete(
  "/:id_planta",
  verificarToken,
  eliminarFavorito
);

module.exports = router;