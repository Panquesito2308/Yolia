const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
  listarPlantasAdmin,
  obtenerPlantaAdmin,
  crearPlantaAdmin,
  actualizarPlantaAdmin,
  eliminarPlantaAdmin,
  enviarRevisionPlantaAdmin,
} = require("../controllers/admin.plantas.controller");

const { verificarToken, permitirRoles } = require("../middlewares/auth.middleware");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const nombreArchivo = `planta_${Date.now()}${extension}`;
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
    fileSize: 3 * 1024 * 1024,
  },
});

router.get("/", verificarToken, permitirRoles("admin"), listarPlantasAdmin);

router.get("/:id", verificarToken, permitirRoles("admin"), obtenerPlantaAdmin);

router.post(
  "/",
  verificarToken,
  permitirRoles("admin"),
  upload.single("imagen_principal"),
  crearPlantaAdmin
);

router.put(
  "/:id",
  verificarToken,
  permitirRoles("admin"),
  upload.single("imagen_principal"),
  actualizarPlantaAdmin
);

router.delete(
  "/:id",
  verificarToken,
  permitirRoles("admin"),
  eliminarPlantaAdmin
);

router.put(
  "/:id/enviar-revision",
  verificarToken,
  permitirRoles("admin"),
  enviarRevisionPlantaAdmin
);

module.exports = router;