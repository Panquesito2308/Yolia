const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
  registrarUsuario,
  loginUsuario,
  obtenerPerfil,
  actualizarPerfil,
  cambiarPassword,
  forgotPassword,
  resetPassword,
  subirAvatar,
} = require("../controllers/auth.controller");

const { verificarToken } = require("../middlewares/auth.middleware");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/avatars");
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const nombreArchivo = `avatar_${Date.now()}${extension}`;
    cb(null, nombreArchivo);
  },
});

const fileFilter = (req, file, cb) => {
  const tiposPermitidos = ["image/jpeg", "image/png", "image/jpg", "image/webp"];

  if (tiposPermitidos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Solo se permiten imágenes JPG, PNG o WEBP"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

router.post("/register", registrarUsuario);
router.post("/login", loginUsuario);
router.get("/me", verificarToken, obtenerPerfil);

router.put("/perfil", verificarToken, actualizarPerfil);
router.put("/cambiar-password", verificarToken, cambiarPassword);
router.put("/avatar", verificarToken, upload.single("avatar"), subirAvatar);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;