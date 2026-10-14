const pool = require("../config/db");

/*
|--------------------------------------------------------------------------
| OBTENER PLANTAS
|--------------------------------------------------------------------------
|
| Este endpoint se utiliza para:
|
| - Home
| - Catálogo
| - Categorías
|
| Solo devuelve información resumida porque no necesitamos cargar
| los 27 campos para mostrar una tarjeta.
|
*/

const obtenerPlantas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        c.nombre AS categoria,
        p.imagen_principal,
        ci.nombre AS centro_investigacion,
        p.fecha_aprobacion
      FROM plantas p

      INNER JOIN categorias c 
        ON p.id_categoria = c.id_categoria

      LEFT JOIN usuarios u
        ON p.aprobado_por = u.id_usuario

      LEFT JOIN centros_investigacion ci
        ON u.id_centro = ci.id_centro

      WHERE p.estado_revision = 'aprobada'

      ORDER BY p.id_planta DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error(
      "Error al obtener plantas:",
      error
    );

    res.status(500).json({
      mensaje:
        "Error interno del servidor",

      error: error.message,
      codigo: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
    });
  }
};

/*
|--------------------------------------------------------------------------
| OBTENER PLANTA POR ID
|--------------------------------------------------------------------------
|
| Este endpoint se utiliza para la ficha completa.
|
| p.* obtiene TODOS los campos de la tabla plantas.
|
*/

const obtenerPlantaPorId = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    /*
    |--------------------------------------------------------------------------
    | VALIDAR ID
    |--------------------------------------------------------------------------
    */

    const idPlanta = Number(id);

    if (
      !Number.isInteger(idPlanta) ||
      idPlanta <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "El ID de la planta no es válido",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CONSULTA COMPLETA
    |--------------------------------------------------------------------------
    */

    const [rows] = await pool.query(
      `
      SELECT
        p.*,

        c.nombre AS categoria,

        ci.nombre AS centro_investigacion,

        u.nombre AS nombre_aprobador

      FROM plantas p

      INNER JOIN categorias c
        ON p.id_categoria = c.id_categoria

      LEFT JOIN usuarios u
        ON p.aprobado_por = u.id_usuario

      LEFT JOIN centros_investigacion ci
        ON u.id_centro = ci.id_centro

      WHERE p.id_planta = ?
        AND p.estado_revision = 'aprobada'

      LIMIT 1
      `,
      [idPlanta]
    );

    /*
    |--------------------------------------------------------------------------
    | NO ENCONTRADA
    |--------------------------------------------------------------------------
    */

    if (rows.length === 0) {
      return res.status(404).json({
        mensaje:
          "Planta no encontrada o no aprobada",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | RESPUESTA
    |--------------------------------------------------------------------------
    */

    res.json(rows[0]);
  } catch (error) {
    console.error(
      "Error al obtener planta por ID:",
      error
    );

    res.status(500).json({
      mensaje:
        "Error interno del servidor",

      error: error.message,
      codigo: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
    });
  }
};

module.exports = {
  obtenerPlantas,
  obtenerPlantaPorId,
};