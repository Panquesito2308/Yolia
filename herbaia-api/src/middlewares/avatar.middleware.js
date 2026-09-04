const multer = require("multer");
const path = require("path");
const fs = require("fs");

const carpetaAvatares = path.join(
  __dirname,
  "../../uploads/avatars"
);

if (!fs.existsSync(carpetaAvatares)) {
  fs.mkdirSync(carpetaAvatares, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (
    req,
    file,
    callback
  ) => {
    callback(null, carpetaAvatares);
  },

  filename: (
    req,
    file,
    callback
  ) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const nombreArchivo = `avatar-${
      req.usuario.id_usuario
    }-${Date.now()}${extension}`;

    callback(null, nombreArchivo);
  },
});

const filtroArchivo = (
  req,
  file,
  callback
) => {
  const tiposPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (
    !tiposPermitidos.includes(
      file.mimetype
    )
  ) {
    return callback(
      new Error(
        "Solo se permiten imágenes JPG, PNG o WEBP"
      )
    );
  }

  callback(null, true);
};

const subirAvatar = multer({
  storage,
  fileFilter: filtroArchivo,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = subirAvatar;