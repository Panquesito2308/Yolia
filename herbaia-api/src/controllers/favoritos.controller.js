const pool = require("../config/db");

/**
 * GET /api/favoritos
 *
 * Obtiene las plantas favoritas
 * del usuario autenticado.
 */
const obtenerFavoritos = async (req, res) => {
  try {
    const idUsuario =
      req.usuario?.id_usuario;

    if (!idUsuario) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario.",
      });
    }

    const [favoritos] =
      await pool.query(
        `
        SELECT
          f.id_favorito,
          f.id_usuario,
          f.id_planta,
          f.created_at,
          p.nombre_comun,
          p.nombre_cientifico,
          p.imagen_principal,
          p.descripcion,
          p.parte_utilizada,
          COALESCE(
            c.nombre,
            'Sin categoría'
          ) AS categoria
        FROM favoritos AS f
        INNER JOIN plantas AS p
          ON p.id_planta = f.id_planta
        LEFT JOIN categorias AS c
          ON c.id_categoria = p.id_categoria
        WHERE f.id_usuario = ?
        ORDER BY
          f.created_at DESC,
          f.id_favorito DESC
        `,
        [idUsuario]
      );

    return res.status(200).json(
      favoritos
    );
  } catch (error) {
    console.error(
      "Error al obtener favoritos:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudieron obtener los favoritos.",
    });
  }
};

/**
 * POST /api/favoritos
 *
 * Agrega una planta a los favoritos
 * del usuario autenticado.
 */
const agregarFavorito = async (
  req,
  res
) => {
  const conexion =
    await pool.getConnection();

  try {
    const idUsuario =
      req.usuario?.id_usuario;

    const idPlanta =
      Number(req.body?.id_planta);

    if (!idUsuario) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario.",
      });
    }

    if (
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El id de la planta es obligatorio y debe ser válido.",
      });
    }

    await conexion.beginTransaction();

    const [plantas] =
      await conexion.query(
        `
        SELECT
          id_planta,
          nombre_comun
        FROM plantas
        WHERE id_planta = ?
        LIMIT 1
        `,
        [idPlanta]
      );

    if (plantas.length === 0) {
      await conexion.rollback();

      return res.status(404).json({
        mensaje:
          "La planta seleccionada no existe.",
      });
    }

    const [favoritosExistentes] =
      await conexion.query(
        `
        SELECT id_favorito
        FROM favoritos
        WHERE
          id_usuario = ?
          AND id_planta = ?
        LIMIT 1
        `,
        [
          idUsuario,
          idPlanta,
        ]
      );

    if (
      favoritosExistentes.length > 0
    ) {
      await conexion.rollback();

      return res.status(409).json({
        mensaje:
          "Esta planta ya está en favoritos.",
      });
    }

    const [resultado] =
      await conexion.query(
        `
        INSERT INTO favoritos (
          id_usuario,
          id_planta
        )
        VALUES (?, ?)
        `,
        [
          idUsuario,
          idPlanta,
        ]
      );

    await conexion.commit();

    return res.status(201).json({
      mensaje:
        "Planta agregada a favoritos.",
      favorito: {
        id_favorito:
          resultado.insertId,
        id_usuario:
          idUsuario,
        id_planta:
          idPlanta,
        nombre_comun:
          plantas[0].nombre_comun,
      },
    });
  } catch (error) {
    await conexion.rollback();

    if (
      error.code ===
      "ER_DUP_ENTRY"
    ) {
      return res.status(409).json({
        mensaje:
          "Esta planta ya está en favoritos.",
      });
    }

    if (
      error.code ===
      "ER_NO_REFERENCED_ROW_2"
    ) {
      return res.status(404).json({
        mensaje:
          "La planta seleccionada no existe.",
      });
    }

    console.error(
      "Error al agregar favorito:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo agregar la planta a favoritos.",
    });
  } finally {
    conexion.release();
  }
};

/**
 * DELETE /api/favoritos/:id_planta
 *
 * Elimina una planta de los favoritos
 * del usuario autenticado.
 */
const eliminarFavorito = async (
  req,
  res
) => {
  try {
    const idUsuario =
      req.usuario?.id_usuario;

    const idPlanta =
      Number(req.params?.id_planta);

    if (!idUsuario) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario.",
      });
    }

    if (
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El id de la planta no es válido.",
      });
    }

    const [resultado] =
      await pool.query(
        `
        DELETE FROM favoritos
        WHERE
          id_usuario = ?
          AND id_planta = ?
        `,
        [
          idUsuario,
          idPlanta,
        ]
      );

    if (
      resultado.affectedRows === 0
    ) {
      return res.status(404).json({
        mensaje:
          "La planta no se encuentra en tus favoritos.",
      });
    }

    return res.status(200).json({
      mensaje:
        "Favorito eliminado correctamente.",
      id_planta:
        idPlanta,
    });
  } catch (error) {
    console.error(
      "Error al eliminar favorito:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo eliminar el favorito.",
    });
  }
};

/**
 * GET /api/favoritos/verificar/:id_planta
 *
 * Comprueba si una planta está guardada
 * por el usuario autenticado.
 */
const verificarFavorito = async (
  req,
  res
) => {
  try {
    const idUsuario =
      req.usuario?.id_usuario;

    const idPlanta =
      Number(req.params?.id_planta);

    if (!idUsuario) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario.",
      });
    }

    if (
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El id de la planta no es válido.",
      });
    }

    const [favoritos] =
      await pool.query(
        `
        SELECT id_favorito
        FROM favoritos
        WHERE
          id_usuario = ?
          AND id_planta = ?
        LIMIT 1
        `,
        [
          idUsuario,
          idPlanta,
        ]
      );

    return res.status(200).json({
      esFavorito:
        favoritos.length > 0,
      id_favorito:
        favoritos[0]?.id_favorito ??
        null,
    });
  } catch (error) {
    console.error(
      "Error al verificar favorito:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo verificar el favorito.",
    });
  }
};

module.exports = {
  obtenerFavoritos,
  agregarFavorito,
  eliminarFavorito,
  verificarFavorito,
};