const pool = require("../config/db");

const listarPlantasAdmin = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        p.id_planta,
        p.nombre_comun,
        p.nombre_cientifico,
        p.familia_botanica,
        p.descripcion,
        p.habitat,
        p.distribucion_geografica,
        p.indicaciones,
        p.beneficios,
        p.parte_utilizada,
        p.preparacion,
        p.administracion,
        p.dosis,
        p.contraindicaciones,
        p.efectos_secundarios,
        p.interacciones,
        p.embarazo_lactancia,
        p.nivel_evidencia,
        p.presentaciones,
        p.imagen_principal,
        p.estado_revision,
        p.fecha_aprobacion,
        p.observaciones_revision,
        c.id_categoria,
        c.nombre AS categoria
      FROM plantas p
      LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
      ORDER BY p.id_planta DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error("Error al listar plantas admin:", error);
    res.status(500).json({ mensaje: "Error al listar plantas" });
  }
};

const obtenerPlantaAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const [plantas] = await pool.query(
      `
      SELECT 
        p.*,
        c.nombre AS categoria
      FROM plantas p
      LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE p.id_planta = ?
      LIMIT 1
      `,
      [id]
    );

    if (plantas.length === 0) {
      return res.status(404).json({ mensaje: "Planta no encontrada" });
    }

    const [sintomas] = await pool.query(
      `
      SELECT s.id_sintoma, s.nombre, ps.observacion
      FROM plantas_sintomas ps
      INNER JOIN sintomas s ON ps.id_sintoma = s.id_sintoma
      WHERE ps.id_planta = ?
      `,
      [id]
    );

    res.json({
      ...plantas[0],
      sintomas,
    });
  } catch (error) {
    console.error("Error al obtener planta admin:", error);
    res.status(500).json({ mensaje: "Error al obtener planta" });
  }
};

const crearPlantaAdmin = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const {
      nombre_comun,
      nombre_cientifico,
      familia_botanica,
      descripcion,
      id_categoria,
      habitat,
      distribucion_geografica,
      indicaciones,
      beneficios,
      parte_utilizada,
      preparacion,
      administracion,
      dosis,
      contraindicaciones,
      efectos_secundarios,
      interacciones,
      embarazo_lactancia,
      nivel_evidencia,
      presentaciones,
      sintomas,
    } = req.body;

    if (!nombre_comun || !nombre_cientifico || !id_categoria) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "Nombre común, nombre científico y categoría son obligatorios",
      });
    }

    const imagen_principal = req.file ? req.file.filename : null;

    const [resultado] = await connection.query(
      `
      INSERT INTO plantas (
        nombre_comun,
        nombre_cientifico,
        familia_botanica,
        descripcion,
        id_categoria,
        habitat,
        distribucion_geografica,
        indicaciones,
        beneficios,
        parte_utilizada,
        preparacion,
        administracion,
        dosis,
        contraindicaciones,
        efectos_secundarios,
        interacciones,
        embarazo_lactancia,
        nivel_evidencia,
        presentaciones,
        imagen_principal,
        estado_revision
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'borrador')
      `,
      [
        nombre_comun,
        nombre_cientifico,
        familia_botanica || null,
        descripcion || null,
        id_categoria,
        habitat || null,
        distribucion_geografica || null,
        indicaciones || null,
        beneficios || null,
        parte_utilizada || null,
        preparacion || null,
        administracion || null,
        dosis || null,
        contraindicaciones || null,
        efectos_secundarios || null,
        interacciones || null,
        embarazo_lactancia || "consultar_medico",
        nivel_evidencia || "tradicional",
        presentaciones || null,
        imagen_principal,
      ]
    );

    const id_planta = resultado.insertId;

    if (sintomas) {
      const sintomasArray = JSON.parse(sintomas);

      for (const id_sintoma of sintomasArray) {
        await connection.query(
          `
          INSERT IGNORE INTO plantas_sintomas (id_planta, id_sintoma)
          VALUES (?, ?)
          `,
          [id_planta, id_sintoma]
        );
      }
    }

    await connection.commit();

    res.status(201).json({
      mensaje: "Planta creada correctamente",
      id_planta,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al crear planta:", error);
    res.status(500).json({ mensaje: "Error al crear planta" });
  } finally {
    connection.release();
  }
};

const actualizarPlantaAdmin = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { id } = req.params;

    const {
      nombre_comun,
      nombre_cientifico,
      familia_botanica,
      descripcion,
      id_categoria,
      habitat,
      distribucion_geografica,
      indicaciones,
      beneficios,
      parte_utilizada,
      preparacion,
      administracion,
      dosis,
      contraindicaciones,
      efectos_secundarios,
      interacciones,
      embarazo_lactancia,
      nivel_evidencia,
      presentaciones,
      sintomas,
    } = req.body;

    if (!nombre_comun || !nombre_cientifico || !id_categoria) {
      await connection.rollback();
      return res.status(400).json({
        mensaje: "Nombre común, nombre científico y categoría son obligatorios",
      });
    }

    const [existe] = await connection.query(
      "SELECT id_planta, imagen_principal FROM plantas WHERE id_planta = ? LIMIT 1",
      [id]
    );

    if (existe.length === 0) {
      await connection.rollback();
      return res.status(404).json({ mensaje: "Planta no encontrada" });
    }

    const imagen_principal = req.file
      ? req.file.filename
      : existe[0].imagen_principal;

    await connection.query(
      `
      UPDATE plantas
      SET
        nombre_comun = ?,
        nombre_cientifico = ?,
        familia_botanica = ?,
        descripcion = ?,
        id_categoria = ?,
        habitat = ?,
        distribucion_geografica = ?,
        indicaciones = ?,
        beneficios = ?,
        parte_utilizada = ?,
        preparacion = ?,
        administracion = ?,
        dosis = ?,
        contraindicaciones = ?,
        efectos_secundarios = ?,
        interacciones = ?,
        embarazo_lactancia = ?,
        nivel_evidencia = ?,
        presentaciones = ?,
        imagen_principal = ?,
        estado_revision = 'borrador',
        fecha_aprobacion = NULL,
        aprobado_por = NULL,
        observaciones_revision = NULL
      WHERE id_planta = ?
      `,
      [
        nombre_comun,
        nombre_cientifico,
        familia_botanica || null,
        descripcion || null,
        id_categoria,
        habitat || null,
        distribucion_geografica || null,
        indicaciones || null,
        beneficios || null,
        parte_utilizada || null,
        preparacion || null,
        administracion || null,
        dosis || null,
        contraindicaciones || null,
        efectos_secundarios || null,
        interacciones || null,
        embarazo_lactancia || "consultar_medico",
        nivel_evidencia || "tradicional",
        presentaciones || null,
        imagen_principal,
        id,
      ]
    );

    await connection.query(
      "DELETE FROM plantas_sintomas WHERE id_planta = ?",
      [id]
    );

    if (sintomas) {
      const sintomasArray = JSON.parse(sintomas);

      for (const id_sintoma of sintomasArray) {
        await connection.query(
          `
          INSERT IGNORE INTO plantas_sintomas (id_planta, id_sintoma)
          VALUES (?, ?)
          `,
          [id, id_sintoma]
        );
      }
    }

    await connection.commit();

    res.json({
      mensaje: "Planta actualizada correctamente",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error al actualizar planta:", error);
    res.status(500).json({ mensaje: "Error al actualizar planta" });
  } finally {
    connection.release();
  }
};

const eliminarPlantaAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await pool.query(
      "DELETE FROM plantas WHERE id_planta = ?",
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    res.json({
      mensaje: "Planta eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar planta:", error);
    res.status(500).json({
      mensaje: "Error al eliminar planta",
    });
  }
};

const enviarRevisionPlantaAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await pool.query(
      `
      UPDATE plantas
      SET estado_revision = 'pendiente_revision'
      WHERE id_planta = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    res.json({
      mensaje: "Planta enviada a revisión correctamente",
    });
  } catch (error) {
    console.error("Error al enviar planta a revisión:", error);
    res.status(500).json({
      mensaje: "Error al enviar planta a revisión",
    });
  }
};

module.exports = {
  listarPlantasAdmin,
  obtenerPlantaAdmin,
  crearPlantaAdmin,
  actualizarPlantaAdmin,
  eliminarPlantaAdmin,
  enviarRevisionPlantaAdmin,
};