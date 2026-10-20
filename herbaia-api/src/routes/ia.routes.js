
const express = require("express");
const multer = require("multer");
const { identificarPlanta } = require("../controllers/ia.controller");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return cb(null, true);
    }
    cb(new Error("Solo se permiten imágenes JPG, PNG o WebP"));
  },
});

router.post("/identificar", upload.single("imagen"), identificarPlanta);

module.exports = router;
