
const pool = require("../config/db");
const { notificarRol } = require("../utils/notificaciones");

// =====================================================
// FUNCIONES AUXILIARES
// =====================================================

const convertirAIds = (valor) => {
  if (valor === undefined || valor === null || valor === "") {
    return [];
  }

  let datos = valor;

  if (typeof valor === "string") {
    try {
      datos = JSON.parse(valor);
    } catch {
      datos = [valor];
    }
  }

  if (!Array.isArray(datos)) {
    datos = [datos];
  }

  return [
    ...new Set(
      datos
        .map((item) => Number(item))
        .filter((item) => Number.isInteger(item) && item > 0)
    ),
  ];
};

const obtenerCategoriasDelBody = (body) => {
  const categorias = convertirAIds(body.categorias);

  if (categorias.length > 0) {
    return categorias;
  }

  return convertirAIds(body.id_categoria);
};

const validarCategorias = async (connection, categorias) => {
  if (categorias.length === 0) {
    return false;
  }

  const placeholders = categorias.map(() => "?").join(",");

  const [rows] = await connection.query(
    `SELECT id_categoria
     FROM categorias
     WHERE id_categoria IN (${placeholders})`,
    categorias
  );

  return rows.length === categorias.length;
};

const validarSintomas = async (connection, sintomas) => {
  if (sintomas.length === 0) {
    return true;
  }

  const placeholders = sintomas.map(() => "?").join(",");

  const [rows] = await connection.query(
    `SELECT id_sintoma
     FROM sintomas
     WHERE id_sintoma IN (${placeholders})`,
    sintomas
  );

  return rows.length === sintomas.length;
};

const guardarCategoriasPlanta = async (
  connection,
  idPlanta,
  categorias
) => {
  if (categorias.length === 0) {
    return;
  }

  const valores = categorias.map((idCategoria) => [
    idPlanta,
    idCategoria,
  ]);

  await connection.query(
    `INSERT IGNORE INTO plantas_categorias
     (id_planta, id_categoria)
     VALUES ?`,
    [valores]
  );
};

const guardarSintomasPlanta = async (
  connection,
  idPlanta,
  sintomas
) => {
  if (sintomas.length === 0) {
    return;
  }

  const valores = sintomas.map((idSintoma) => [
    idPlanta,
    idSintoma,
  ]);

  await connection.query(
    `INSERT IGNORE INTO plantas_sintomas
     (id_planta, id_sintoma)
     VALUES ?`,
    [valores]
  );
};

// =====================================================
// SINCRONIZACIÓN OFFLINE
// =====================================================

const obtenerIdOperacion = (valor) => {
  if (valor === undefined || valor === null || valor === "") {
    return null;
  }

  // IndexedDB genera UUID mediante crypto.randomUUID().
  if (
    typeof valor !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(valor)
  ) {
    return false;
  }

  return valor.toLowerCase();
};

const obtenerIdUsuarioAutenticado = (req) => {
  const usuario = req.usuario || {};

  const id = Number(
    usuario.id_usuario ??
    usuario.id ??
    usuario.userId
  );

  return Number.isSafeInteger(id) && id > 0
    ? id
    : null;
};

const consultarOperacionProcesada = async (idOperacion) => {
  const [filas] = await pool.query(
    `SELECT
       id_operacion,
       tipo_operacion,
       id_usuario,
       id_planta
     FROM operaciones_sincronizacion
     WHERE id_operacion = ?
     LIMIT 1`,
    [idOperacion]
  );

  return filas[0] || null;
};

const responderOperacionExistente = (
  res,
  operacion,
  idUsuario
) => {
  if (
    Number(operacion.id_usuario) !== idUsuario ||
    operacion.tipo_operacion !== "CREAR_PLANTA"
  ) {
    return res.status(409).json({
      mensaje: "El identificador pertenece a otra operación",
    });
  }

  if (!operacion.id_planta) {
    return res.status(409).json({
      mensaje: "La operación requiere revisión",
    });
  }

  return res.status(200).json({
    mensaje: "Operación sincronizada anteriormente",
    id_operacion: operacion.id_operacion,
    id_planta: operacion.id_planta,
    duplicado: true,
    ya_sincronizada: true,
  });
};

// =====================================================
// LISTAR TODAS LAS PLANTAS
// =====================================================

const listarPlantasAdmin = async (req, res) => {
  try {
    const [plantas] = await pool.query(`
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
        p.id_categoria,
        c_principal.nombre AS categoria
      FROM plantas p
      LEFT JOIN categorias c_principal
        ON p.id_categoria = c_principal.id_categoria
      ORDER BY p.id_planta DESC
    `);

    if (plantas.length === 0) {
      return res.status(200).json([]);
    }

    const idsPlantas = plantas.map(
      (planta) => planta.id_planta
    );

    const placeholders = idsPlantas.map(() => "?").join(",");

    const [categorias] = await pool.query(
      `SELECT
         pc.id_planta,
         c.id_categoria,
         c.nombre,
         c.descripcion
       FROM plantas_categorias pc
       INNER JOIN categorias c
         ON pc.id_categoria = c.id_categoria
       WHERE pc.id_planta IN (${placeholders})
       ORDER BY pc.id_planta, c.nombre`,
      idsPlantas
    );

    const categoriasPorPlanta = new Map();

    for (const categoria of categorias) {
      if (!categoriasPorPlanta.has(categoria.id_planta)) {
        categoriasPorPlanta.set(categoria.id_planta, []);
      }

      categoriasPorPlanta.get(categoria.id_planta).push({
        id_categoria: categoria.id_categoria,
        nombre: categoria.nombre,
        descripcion: categoria.descripcion,
      });
    }

    const resultado = plantas.map((planta) => {
      let categoriasPlanta =
        categoriasPorPlanta.get(planta.id_planta) || [];

      // Compatibilidad con plantas anteriores.
      if (
        categoriasPlanta.length === 0 &&
        planta.id_categoria &&
        planta.categoria
      ) {
        categoriasPlanta = [
          {
            id_categoria: planta.id_categoria,
            nombre: planta.categoria,
            descripcion: null,
          },
        ];
      }

      return {
        ...planta,
        categorias: categoriasPlanta,
      };
    });

    return res.status(200).json(resultado);
  } catch (error) {
    console.error("Error al listar plantas admin:", error);

    return res.status(500).json({
      mensaje: "Error al listar plantas",
    });
  }
};

// =====================================================
// OBTENER UNA PLANTA PARA EDITAR
// =====================================================

const obtenerPlantaAdmin = async (req, res) => {
  try {
    const idPlanta = Number(req.params.id);

    if (!Number.isInteger(idPlanta) || idPlanta <= 0) {
      return res.status(400).json({
        mensaje: "El identificador de la planta no es válido",
      });
    }

    const [plantas] = await pool.query(
      `SELECT
         p.*,
         c.nombre AS categoria
       FROM plantas p
       LEFT JOIN categorias c
         ON p.id_categoria = c.id_categoria
       WHERE p.id_planta = ?
       LIMIT 1`,
      [idPlanta]
    );

    if (plantas.length === 0) {
      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    const [categorias] = await pool.query(
      `SELECT
         c.id_categoria,
         c.nombre,
         c.descripcion
       FROM plantas_categorias pc
       INNER JOIN categorias c
         ON pc.id_categoria = c.id_categoria
       WHERE pc.id_planta = ?
       ORDER BY c.nombre`,
      [idPlanta]
    );

    const [sintomas] = await pool.query(
      `SELECT
         s.id_sintoma,
         s.nombre,
         s.descripcion,
         s.tipo,
         ps.observacion
       FROM plantas_sintomas ps
       INNER JOIN sintomas s
         ON ps.id_sintoma = s.id_sintoma
       WHERE ps.id_planta = ?
       ORDER BY s.tipo, s.nombre`,
      [idPlanta]
    );

    let categoriasPlanta = categorias;

    if (
      categoriasPlanta.length === 0 &&
      plantas[0].id_categoria
    ) {
      categoriasPlanta = [
        {
          id_categoria: plantas[0].id_categoria,
          nombre: plantas[0].categoria,
          descripcion: null,
        },
      ];
    }

    return res.status(200).json({
      ...plantas[0],
      categorias: categoriasPlanta,
      categorias_ids: categoriasPlanta.map(
        (categoria) => categoria.id_categoria
      ),
      sintomas,
    });
  } catch (error) {
    console.error("Error al obtener planta admin:", error);

    return res.status(500).json({
      mensaje: "Error al obtener planta",
    });
  }
};

// =====================================================
// CREAR PLANTA
// REGISTRO NORMAL + SINCRONIZACIÓN OFFLINE
// =====================================================

// Identidad básica de especie; conserva rangos infraespecíficos e híbridos.
const claveEspecie = (nombre) => {
  const partes = String(nombre || "").trim().toLowerCase().split(/\s+/);
  if (partes.length < 2) return partes.join(" ");
  if (partes.some(p => p === "×" || p === "x" || /^(subsp\.?|ssp\.?|var\.?|f\.|forma)$/.test(p))) {
    return partes.join(" ");
  }
  return partes.slice(0, 2).join(" ");
};

const buscarPlantaDuplicada = async (connection, nombre, excluir = null) => {
  const [filas] = await connection.query(
    "SELECT id_planta, nombre_comun, nombre_cientifico, estado_revision FROM plantas"
  );
  const clave = claveEspecie(nombre);
  return filas.find(p => Number(p.id_planta) !== Number(excluir) &&
    claveEspecie(p.nombre_cientifico) === clave) || null;
};

const crearPlantaAdmin = async (req, res) => {
  let connection;
  let transaccionIniciada = false;
  let idOperacion = null;
  let idUsuario = null;

  try {
    idOperacion = obtenerIdOperacion(req.body?.id_operacion);

    if (idOperacion === false) {
      return res.status(400).json({
        mensaje: "id_operacion debe ser un UUID válido",
      });
    }

    // La sincronización requiere usuario autenticado.
    if (idOperacion) {
      idUsuario = obtenerIdUsuarioAutenticado(req);

      if (!idUsuario) {
        return res.status(401).json({
          mensaje:
            "El token no contiene un identificador de usuario válido",
        });
      }

      // Si el servidor ya procesó la operación,
      // no se crea otra planta.
      const existente = await consultarOperacionProcesada(
        idOperacion
      );

      if (existente) {
        return responderOperacionExistente(
          res,
          existente,
          idUsuario
        );
      }
    }

    const {
      nombre_comun,
      nombre_cientifico,
      familia_botanica,
      descripcion,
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
    } = req.body;

    const categorias = obtenerCategoriasDelBody(req.body);
    const sintomas = convertirAIds(req.body.sintomas);

    if (
      typeof nombre_comun !== "string" ||
      !nombre_comun.trim() ||
      typeof nombre_cientifico !== "string" ||
      !nombre_cientifico.trim()
    ) {
      return res.status(400).json({
        mensaje:
          "El nombre común y el nombre científico son obligatorios",
      });
    }

    if (categorias.length === 0) {
      return res.status(400).json({
        mensaje: "Selecciona al menos una categoría",
      });
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transaccionIniciada = true;

    // La reserva se realiza ANTES de insertar la planta.
    // La clave primaria impide procesar el mismo UUID dos veces.
    if (idOperacion) {
      await connection.query(
        `INSERT INTO operaciones_sincronizacion (
           id_operacion,
           tipo_operacion,
           id_usuario,
           id_planta
         ) VALUES (?, 'CREAR_PLANTA', ?, NULL)`,
        [idOperacion, idUsuario]
      );
    }

    const categoriasValidas = await validarCategorias(
      connection,
      categorias
    );

    if (!categoriasValidas) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "Una o más categorías seleccionadas no existen",
      });
    }

    const sintomasValidos = await validarSintomas(
      connection,
      sintomas
    );

    if (!sintomasValidos) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "Uno o más síntomas seleccionados no existen",
      });
    }

    const duplicada = await buscarPlantaDuplicada(connection, nombre_cientifico);
    if (duplicada) {
      await connection.rollback();
      transaccionIniciada = false;
      return res.status(409).json({
        codigo: "PLANTA_DUPLICADA",
        mensaje: "Esta especie ya está registrada en Yolia.",
        planta: duplicada,
      });
    }

    const idCategoriaPrincipal = categorias[0];

    const imagenPrincipal = req.file
      ? req.file.filename
      : null;

    const [resultado] = await connection.query(
      `INSERT INTO plantas (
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
       ) VALUES (
         ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
         ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
         'borrador'
       )`,
      [
        nombre_comun.trim(),
        nombre_cientifico.trim(),
        familia_botanica?.trim() || null,
        descripcion?.trim() || null,
        idCategoriaPrincipal,
        habitat?.trim() || null,
        distribucion_geografica?.trim() || null,
        indicaciones?.trim() || null,
        beneficios?.trim() || null,
        parte_utilizada?.trim() || null,
        preparacion?.trim() || null,
        administracion?.trim() || null,
        dosis?.trim() || null,
        contraindicaciones?.trim() || null,
        efectos_secundarios?.trim() || null,
        interacciones?.trim() || null,
        embarazo_lactancia || "consultar_medico",
        nivel_evidencia || "tradicional",
        presentaciones?.trim() || null,
        imagenPrincipal,
      ]
    );

    const idPlanta = resultado.insertId;

    await guardarCategoriasPlanta(
      connection,
      idPlanta,
      categorias
    );

    await guardarSintomasPlanta(
      connection,
      idPlanta,
      sintomas
    );

    // Asociar la operación con la planta creada.
    if (idOperacion) {
      await connection.query(
        `UPDATE operaciones_sincronizacion
         SET id_planta = ?
         WHERE id_operacion = ?
           AND id_usuario = ?`,
        [idPlanta, idOperacion, idUsuario]
      );
    }

    await connection.commit();
    transaccionIniciada = false;

    return res.status(201).json({
      mensaje: "Planta creada correctamente",
      id_planta: idPlanta,
      id_categoria: idCategoriaPrincipal,
      categorias,
      sintomas,
      ...(idOperacion
        ? {
            id_operacion: idOperacion,
            duplicado: false,
            ya_sincronizada: false,
          }
        : {}),
    });
  } catch (error) {
    if (connection && transaccionIniciada) {
      try {
        await connection.rollback();
        transaccionIniciada = false;
      } catch (rollbackError) {
        console.error(
          "Error al revertir creación de planta:",
          rollbackError
        );
      }
    }

    // Si dos peticiones intentaron procesar el mismo UUID,
    // consultar el resultado de la que se confirmó primero.
    if (
      idOperacion &&
      (error.code === "ER_DUP_ENTRY" || error.errno === 1062)
    ) {
      try {
        const existente = await consultarOperacionProcesada(
          idOperacion
        );

        if (existente) {
          return responderOperacionExistente(
            res,
            existente,
            idUsuario
          );
        }
      } catch (consultaError) {
        console.error(
          "Error al consultar operación existente:",
          consultaError
        );
      }
    }

    console.error("Error al crear planta:", error);

    return res.status(500).json({
      mensaje: "Error al crear planta",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// ACTUALIZAR PLANTA
// =====================================================

const actualizarPlantaAdmin = async (req, res) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const idPlanta = Number(req.params.id);

    if (!Number.isInteger(idPlanta) || idPlanta <= 0) {
      return res.status(400).json({
        mensaje: "El identificador de la planta no es válido",
      });
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transaccionIniciada = true;

    const {
      nombre_comun,
      nombre_cientifico,
      familia_botanica,
      descripcion,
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
    } = req.body;

    const categorias = obtenerCategoriasDelBody(req.body);
    const sintomas = convertirAIds(req.body.sintomas);

    if (
      !nombre_comun?.trim() ||
      !nombre_cientifico?.trim()
    ) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "El nombre común y el nombre científico son obligatorios",
      });
    }

    if (categorias.length === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje: "Selecciona al menos una categoría",
      });
    }

    const [plantas] = await connection.query(
      `SELECT
         id_planta,
         imagen_principal
       FROM plantas
       WHERE id_planta = ?
       LIMIT 1
       FOR UPDATE`,
      [idPlanta]
    );

    if (plantas.length === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    const categoriasValidas = await validarCategorias(
      connection,
      categorias
    );

    if (!categoriasValidas) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "Una o más categorías seleccionadas no existen",
      });
    }

    const sintomasValidos = await validarSintomas(
      connection,
      sintomas
    );

    if (!sintomasValidos) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "Uno o más síntomas seleccionados no existen",
      });
    }

    const duplicada = await buscarPlantaDuplicada(connection, nombre_cientifico, idPlanta);
    if (duplicada) {
      await connection.rollback();
      transaccionIniciada = false;
      return res.status(409).json({
        codigo: "PLANTA_DUPLICADA",
        mensaje: "Esta especie ya está registrada en Yolia.",
        planta: duplicada,
      });
    }

    const idCategoriaPrincipal = categorias[0];

    const imagenPrincipal = req.file
      ? req.file.filename
      : plantas[0].imagen_principal;

    await connection.query(
      `UPDATE plantas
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
       WHERE id_planta = ?`,
      [
        nombre_comun.trim(),
        nombre_cientifico.trim(),
        familia_botanica?.trim() || null,
        descripcion?.trim() || null,
        idCategoriaPrincipal,
        habitat?.trim() || null,
        distribucion_geografica?.trim() || null,
        indicaciones?.trim() || null,
        beneficios?.trim() || null,
        parte_utilizada?.trim() || null,
        preparacion?.trim() || null,
        administracion?.trim() || null,
        dosis?.trim() || null,
        contraindicaciones?.trim() || null,
        efectos_secundarios?.trim() || null,
        interacciones?.trim() || null,
        embarazo_lactancia || "consultar_medico",
        nivel_evidencia || "tradicional",
        presentaciones?.trim() || null,
        imagenPrincipal,
        idPlanta,
      ]
    );

    await connection.query(
      `DELETE FROM plantas_categorias
       WHERE id_planta = ?`,
      [idPlanta]
    );

    // Conservar las observaciones de las asociaciones que siguen seleccionadas.
    if (sintomas.length > 0) {
      await connection.query(
        `DELETE FROM plantas_sintomas WHERE id_planta = ?
         AND id_sintoma NOT IN (${sintomas.map(() => "?").join(",")})`,
        [idPlanta, ...sintomas]
      );
    } else {
      await connection.query(
        "DELETE FROM plantas_sintomas WHERE id_planta = ?", [idPlanta]
      );
    }

    await guardarCategoriasPlanta(
      connection,
      idPlanta,
      categorias
    );

    await guardarSintomasPlanta(
      connection,
      idPlanta,
      sintomas
    );

    await connection.commit();
    transaccionIniciada = false;

    return res.status(200).json({
      mensaje: "Planta actualizada correctamente",
      id_planta: idPlanta,
      id_categoria: idCategoriaPrincipal,
      categorias,
      sintomas,
    });
  } catch (error) {
    if (connection && transaccionIniciada) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Error al revertir actualización:",
          rollbackError
        );
      }
    }

    console.error("Error al actualizar planta:", error);

    return res.status(500).json({
      mensaje: "Error al actualizar planta",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// ELIMINAR PLANTA
// =====================================================

const eliminarPlantaAdmin = async (req, res) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const idPlanta = Number(req.params.id);

    if (!Number.isInteger(idPlanta) || idPlanta <= 0) {
      return res.status(400).json({
        mensaje: "El identificador de la planta no es válido",
      });
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transaccionIniciada = true;

    const [plantas] = await connection.query(
      `SELECT id_planta
       FROM plantas
       WHERE id_planta = ?
       LIMIT 1
       FOR UPDATE`,
      [idPlanta]
    );

    if (plantas.length === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    await connection.query(
      `DELETE FROM plantas_categorias
       WHERE id_planta = ?`,
      [idPlanta]
    );

    await connection.query(
      `DELETE FROM plantas_sintomas
       WHERE id_planta = ?`,
      [idPlanta]
    );

    await connection.query(
      `DELETE FROM plantas
       WHERE id_planta = ?`,
      [idPlanta]
    );

    await connection.commit();
    transaccionIniciada = false;

    return res.status(200).json({
      mensaje: "Planta eliminada correctamente",
    });
  } catch (error) {
    if (connection && transaccionIniciada) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Error al revertir eliminación:",
          rollbackError
        );
      }
    }

    console.error("Error al eliminar planta:", error);

    return res.status(500).json({
      mensaje: "Error al eliminar planta",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// ENVIAR PLANTA A REVISIÓN
// =====================================================

const enviarRevisionPlantaAdmin = async (req, res) => {
  let connection;
  let transaccionIniciada = false;

  try {
    const idPlanta = Number(req.params.id);

    if (!Number.isInteger(idPlanta) || idPlanta <= 0) {
      return res.status(400).json({
        mensaje: "El identificador de la planta no es válido",
      });
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();
    transaccionIniciada = true;

    const [plantas] = await connection.query(
      `SELECT
         p.id_planta,
         p.nombre_comun,
         p.estado_revision,
         p.id_categoria,
         (
           SELECT COUNT(*)
           FROM plantas_categorias pc
           WHERE pc.id_planta = p.id_planta
         ) AS total_categorias
       FROM plantas p
       WHERE p.id_planta = ?
       LIMIT 1
       FOR UPDATE`,
      [idPlanta]
    );

    if (plantas.length === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(404).json({
        mensaje: "Planta no encontrada",
      });
    }

    const planta = plantas[0];

    if (
      !["borrador", "rechazada"].includes(
        planta.estado_revision
      )
    ) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(400).json({
        mensaje:
          "La planta no puede enviarse a revisión desde su estado actual",
      });
    }

    // Compatibilidad con plantas anteriores.
    if (
      Number(planta.total_categorias) === 0 &&
      planta.id_categoria
    ) {
      await connection.query(
        `INSERT IGNORE INTO plantas_categorias (
           id_planta,
           id_categoria
         ) VALUES (?, ?)`,
        [idPlanta, planta.id_categoria]
      );
    }

    const [resultado] = await connection.query(
      `UPDATE plantas
       SET
         estado_revision = 'pendiente_revision',
         fecha_aprobacion = NULL,
         aprobado_por = NULL,
         observaciones_revision = NULL
       WHERE id_planta = ?
         AND estado_revision IN ('borrador', 'rechazada')`,
      [idPlanta]
    );

    if (resultado.affectedRows === 0) {
      await connection.rollback();
      transaccionIniciada = false;

      return res.status(409).json({
        mensaje: "La planta ya fue enviada o cambió de estado",
      });
    }

    await notificarRol({
      rol: "investigador",
      titulo: "Nueva planta por revisar",
      mensaje:
        `La planta "${planta.nombre_comun}" fue enviada para revisión científica.`,
      tipo: "revision",
      prioridad: "alta",
      url: "/investigador/revisiones",
      connection,
    });

    await connection.commit();
    transaccionIniciada = false;

    return res.status(200).json({
      mensaje: "Planta enviada a revisión correctamente",
    });
  } catch (error) {
    if (connection && transaccionIniciada) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Error al revertir envío a revisión:",
          rollbackError
        );
      }
    }

    console.error(
      "Error al enviar planta a revisión:",
      error
    );

    return res.status(500).json({
      mensaje: "Error al enviar planta a revisión",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// EXPORTACIONES
// =====================================================

module.exports = {
  listarPlantasAdmin,
  obtenerPlantaAdmin,
  crearPlantaAdmin,
  actualizarPlantaAdmin,
  eliminarPlantaAdmin,
  enviarRevisionPlantaAdmin,
};
