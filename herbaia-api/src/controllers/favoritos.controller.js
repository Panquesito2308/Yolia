const pool = require("../config/db");

const obtenerFavoritos = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;

    const [rows] = await pool.query(
      `
      SELECT 
        f.id_favorito,
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        c.nombre AS categoria,
        p.imagen_principal
      FROM favoritos f
      INNER JOIN plantas p ON f.id_planta = p.id_planta
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE f.id_usuario = ?
      ORDER BY f.created_at DESC
      `,
      [id_usuario]
    );

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener favoritos:", error);
    res.status(500).json({ mensaje: "Error al obtener favoritos" });
  }
};

const agregarFavorito = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;
    const { id_planta } = req.body;

    if (!id_planta) {
      return res.status(400).json({ mensaje: "El id de la planta es obligatorio" });
    }

    await pool.query(
      `
      INSERT INTO favoritos (id_usuario, id_planta)
      VALUES (?, ?)
      `,
      [id_usuario, id_planta]
    );

    res.status(201).json({ mensaje: "Planta agregada a favoritos" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ mensaje: "Esta planta ya está en favoritos" });
    }

    console.error("Error al agregar favorito:", error);
    res.status(500).json({ mensaje: "Error al agregar favorito" });
  }
};

const eliminarFavorito = async (req, res) => {
  try {
    const id_usuario = req.usuario.id_usuario;
    const { id_planta } = req.params;

    await pool.query(
      `
      DELETE FROM favoritos
      WHERE id_usuario = ? AND id_planta = ?
      `,
      [id_usuario, id_planta]
    );

    res.json({ mensaje: "Favorito eliminado" });
  } catch (error) {
    console.error("Error al eliminar favorito:", error);
    res.status(500).json({ mensaje: "Error al eliminar favorito" });
  }
};

module.exports = {
  obtenerFavoritos,
  agregarFavorito,
  eliminarFavorito,
};