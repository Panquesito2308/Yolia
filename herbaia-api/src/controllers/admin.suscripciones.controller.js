const pool = require("../config/db");

const ESTADOS_VALIDOS = [
  "pendiente",
  "autorizada",
  "activa",
  "pausada",
  "cancelada",
  "vencida",
];

const limpiarTexto = (valor) => {
  if (typeof valor !== "string") {
    return "";
  }

  return valor.trim();
};

const obtenerIdValido = (valor) => {
  const id = Number(valor);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return null;
  }

  return id;
};

/* =====================================================
   ESTADÍSTICAS
   GET /api/admin/suscripciones/estadisticas
===================================================== */

const obtenerEstadisticasSuscripciones =
  async (req, res) => {
    try {
      const [[estadisticas]] =
        await pool.query(`
          SELECT
            COUNT(*) AS total,

            SUM(
              CASE
                WHEN estado = 'activa'
                  THEN 1
                ELSE 0
              END
            ) AS activas,

            SUM(
              CASE
                WHEN estado = 'pendiente'
                  THEN 1
                ELSE 0
              END
            ) AS pendientes,

            SUM(
              CASE
                WHEN estado = 'cancelada'
                  THEN 1
                ELSE 0
              END
            ) AS canceladas,

            SUM(
              CASE
                WHEN estado = 'vencida'
                  THEN 1
                ELSE 0
              END
            ) AS vencidas,

            SUM(
              CASE
                WHEN renovacion_automatica = 1
                  THEN 1
                ELSE 0
              END
            ) AS renovacion_automatica

          FROM suscripciones
        `);

      const [[ingresos]] =
        await pool.query(`
          SELECT
            COALESCE(
              SUM(
                CASE
                  WHEN estado = 'aprobado'
                    THEN monto
                  ELSE 0
                END
              ),
              0
            ) AS ingresos_totales,

            COALESCE(
              SUM(
                CASE
                  WHEN estado = 'aprobado'
                    AND YEAR(fecha_pago) =
                      YEAR(CURDATE())
                    AND MONTH(fecha_pago) =
                      MONTH(CURDATE())
                    THEN monto
                  ELSE 0
                END
              ),
              0
            ) AS ingresos_mes

          FROM pagos
        `);

      return res.status(200).json({
        total:
          Number(
            estadisticas.total
          ) || 0,

        activas:
          Number(
            estadisticas.activas
          ) || 0,

        pendientes:
          Number(
            estadisticas.pendientes
          ) || 0,

        canceladas:
          Number(
            estadisticas.canceladas
          ) || 0,

        vencidas:
          Number(
            estadisticas.vencidas
          ) || 0,

        renovacion_automatica:
          Number(
            estadisticas.renovacion_automatica
          ) || 0,

        ingresos_totales:
          Number(
            ingresos.ingresos_totales
          ) || 0,

        ingresos_mes:
          Number(
            ingresos.ingresos_mes
          ) || 0,
      });
    } catch (error) {
      console.error(
        "Error al obtener estadísticas de suscripciones:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "Error al obtener estadísticas de suscripciones",
      });
    }
  };

/* =====================================================
   LISTAR SUSCRIPCIONES
   GET /api/admin/suscripciones
===================================================== */

const obtenerSuscripciones =
  async (req, res) => {
    try {
      const buscar =
        limpiarTexto(
          req.query?.buscar
        );

      const estado =
        limpiarTexto(
          req.query?.estado
        );

      const renovacion =
        limpiarTexto(
          req.query?.renovacion
        );

      if (
        estado &&
        !ESTADOS_VALIDOS.includes(
          estado
        )
      ) {
        return res.status(400).json({
          mensaje:
            "El estado seleccionado no es válido",
        });
      }

      if (
        renovacion &&
        !["0", "1"].includes(
          renovacion
        )
      ) {
        return res.status(400).json({
          mensaje:
            "El filtro de renovación no es válido",
        });
      }

      let sql = `
        SELECT
          s.id_suscripcion,
          s.id_usuario,
          s.id_plan,
          s.proveedor,

          s.id_cliente_stripe
            AS id_cliente_mp,

          s.id_precio_stripe
            AS id_plan_stripe,

          s.id_suscripcion_stripe
            AS id_suscripcion_mp,

          s.estado,
          s.fecha_inicio,
          s.fecha_fin,
          s.renovacion_automatica,

          s.customer_email
            AS payer_email,

          s.created_at,
          s.updated_at,

          u.nombre AS usuario_nombre,
          u.email AS usuario_email,
          u.telefono AS usuario_telefono,
          u.avatar AS usuario_avatar,
          u.es_premium,

          p.nombre AS plan_nombre,
          p.descripcion AS plan_descripcion,
          p.precio AS plan_precio,
          p.moneda AS plan_moneda,
          p.duracion_dias,

          COALESCE(
            pagos_resumen.total_pagos,
            0
          ) AS total_pagos,

          COALESCE(
            pagos_resumen.total_pagado,
            0
          ) AS total_pagado,

          pagos_resumen.ultimo_pago

        FROM suscripciones s

        INNER JOIN usuarios u
          ON u.id_usuario =
            s.id_usuario

        INNER JOIN planes p
          ON p.id_plan =
            s.id_plan

        LEFT JOIN (
          SELECT
            id_suscripcion,

            COUNT(*) AS total_pagos,

            COALESCE(
              SUM(
                CASE
                  WHEN estado = 'aprobado'
                    THEN monto
                  ELSE 0
                END
              ),
              0
            ) AS total_pagado,

            MAX(fecha_pago)
              AS ultimo_pago

          FROM pagos

          GROUP BY
            id_suscripcion
        ) pagos_resumen
          ON pagos_resumen.id_suscripcion =
            s.id_suscripcion

        WHERE 1 = 1
      `;

      const parametros = [];

      if (buscar) {
        const termino =
          `%${buscar}%`;

        sql += `
          AND (
            u.nombre LIKE ?
            OR u.email LIKE ?
            OR u.telefono LIKE ?
            OR s.customer_email LIKE ?
            OR CAST(
              s.id_suscripcion
              AS CHAR
            ) LIKE ?
            OR s.id_cliente_stripe LIKE ?
            OR s.id_suscripcion_stripe LIKE ?
          )
        `;

        parametros.push(
          termino,
          termino,
          termino,
          termino,
          termino,
          termino,
          termino
        );
      }

      if (estado) {
        sql += `
          AND s.estado = ?
        `;

        parametros.push(
          estado
        );
      }

      if (renovacion) {
        sql += `
          AND s.renovacion_automatica = ?
        `;

        parametros.push(
          Number(
            renovacion
          )
        );
      }

      sql += `
        ORDER BY
          s.created_at DESC
      `;

      const [suscripciones] =
        await pool.query(
          sql,
          parametros
        );

      return res.status(200).json(
        suscripciones
      );
    } catch (error) {
      console.error(
        "Error al obtener suscripciones:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "Error al obtener suscripciones",
      });
    }
  };

/* =====================================================
   OBTENER UNA SUSCRIPCIÓN
   GET /api/admin/suscripciones/:id
===================================================== */

const obtenerSuscripcion =
  async (req, res) => {
    try {
      const idSuscripcion =
        obtenerIdValido(
          req.params.id
        );

      if (!idSuscripcion) {
        return res.status(400).json({
          mensaje:
            "El identificador de la suscripción no es válido",
        });
      }

      const [suscripciones] =
        await pool.query(
          `
          SELECT
            s.id_suscripcion,
            s.id_usuario,
            s.id_plan,
            s.proveedor,

            s.id_cliente_stripe
              AS id_cliente_mp,

            s.id_precio_stripe
              AS id_plan_stripe,

            s.id_suscripcion_stripe
              AS id_suscripcion_mp,

            s.estado,
            s.fecha_inicio,
            s.fecha_fin,
            s.renovacion_automatica,

            s.customer_email
              AS payer_email,

            s.created_at,
            s.updated_at,

            u.nombre AS usuario_nombre,
            u.email AS usuario_email,
            u.telefono AS usuario_telefono,
            u.avatar AS usuario_avatar,
            u.es_premium,

            p.nombre AS plan_nombre,
            p.descripcion AS plan_descripcion,
            p.precio AS plan_precio,
            p.moneda AS plan_moneda,
            p.duracion_dias,

            COALESCE(
              pagos_resumen.total_pagos,
              0
            ) AS total_pagos,

            COALESCE(
              pagos_resumen.total_pagado,
              0
            ) AS total_pagado,

            pagos_resumen.ultimo_pago

          FROM suscripciones s

          INNER JOIN usuarios u
            ON u.id_usuario =
              s.id_usuario

          INNER JOIN planes p
            ON p.id_plan =
              s.id_plan

          LEFT JOIN (
            SELECT
              id_suscripcion,

              COUNT(*) AS total_pagos,

              COALESCE(
                SUM(
                  CASE
                    WHEN estado = 'aprobado'
                      THEN monto
                    ELSE 0
                  END
                ),
                0
              ) AS total_pagado,

              MAX(fecha_pago)
                AS ultimo_pago

            FROM pagos

            GROUP BY
              id_suscripcion
          ) pagos_resumen
            ON pagos_resumen.id_suscripcion =
              s.id_suscripcion

          WHERE
            s.id_suscripcion = ?

          LIMIT 1
          `,
          [
            idSuscripcion,
          ]
        );

      if (
        suscripciones.length === 0
      ) {
        return res.status(404).json({
          mensaje:
            "Suscripción no encontrada",
        });
      }

      const [pagos] =
        await pool.query(
          `
          SELECT
            id_pago,
            id_suscripcion,
            id_pago_stripe,
            referencia_externa,
            monto,
            moneda,
            metodo_pago,
            estado,
            fecha_pago,
            created_at,
            updated_at

          FROM pagos

          WHERE
            id_suscripcion = ?

          ORDER BY
            created_at DESC
          `,
          [
            idSuscripcion,
          ]
        );

      return res.status(200).json({
        suscripcion:
          suscripciones[0],

        pagos,
      });
    } catch (error) {
      console.error(
        "Error al obtener detalle de suscripción:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "Error al obtener la suscripción",
      });
    }
  };

/* =====================================================
   ACTUALIZAR ESTADO
   PUT /api/admin/suscripciones/:id/estado
===================================================== */

const actualizarEstadoSuscripcion =
  async (req, res) => {
    let connection;
    let transaccionIniciada =
      false;

    try {
      const idSuscripcion =
        obtenerIdValido(
          req.params.id
        );

      const estado =
        limpiarTexto(
          req.body?.estado
        ).toLowerCase();

      if (!idSuscripcion) {
        return res.status(400).json({
          mensaje:
            "El identificador de la suscripción no es válido",
        });
      }

      if (
        !ESTADOS_VALIDOS.includes(
          estado
        )
      ) {
        return res.status(400).json({
          mensaje:
            "El estado de la suscripción no es válido",
        });
      }

      connection =
        await pool.getConnection();

      await connection.beginTransaction();

      transaccionIniciada =
        true;

      const [suscripciones] =
        await connection.query(
          `
          SELECT
            id_suscripcion,
            id_usuario,
            estado

          FROM suscripciones

          WHERE
            id_suscripcion = ?

          LIMIT 1

          FOR UPDATE
          `,
          [
            idSuscripcion,
          ]
        );

      if (
        suscripciones.length === 0
      ) {
        await connection.rollback();

        transaccionIniciada =
          false;

        return res.status(404).json({
          mensaje:
            "Suscripción no encontrada",
        });
      }

      const suscripcion =
        suscripciones[0];

      const esPremiumActivo =
        [
          "activa",
          "autorizada",
        ].includes(
          estado
        );

      await connection.query(
        `
        UPDATE suscripciones

        SET
          estado = ?,

          renovacion_automatica =
            CASE
              WHEN ? IN (
                'cancelada',
                'vencida'
              )
                THEN 0

              ELSE
                renovacion_automatica
            END,

          updated_at = NOW()

        WHERE
          id_suscripcion = ?
        `,
        [
          estado,
          estado,
          idSuscripcion,
        ]
      );

      await connection.query(
        `
        UPDATE usuarios

        SET
          es_premium = ?,

          fecha_inicio_premium =
            CASE
              WHEN ? = 1
                THEN COALESCE(
                  fecha_inicio_premium,
                  NOW()
                )

              ELSE
                fecha_inicio_premium
            END,

          fecha_fin_premium =
            CASE
              WHEN ? = 1
                THEN fecha_fin_premium

              ELSE
                NOW()
            END,

          updated_at = NOW()

        WHERE
          id_usuario = ?
        `,
        [
          esPremiumActivo
            ? 1
            : 0,

          esPremiumActivo
            ? 1
            : 0,

          esPremiumActivo
            ? 1
            : 0,

          suscripcion.id_usuario,
        ]
      );

      await connection.commit();

      transaccionIniciada =
        false;

      return res.status(200).json({
        mensaje:
          "Estado de la suscripción actualizado correctamente",
      });
    } catch (error) {
      if (
        connection &&
        transaccionIniciada
      ) {
        try {
          await connection.rollback();
        } catch (rollbackError) {
          console.error(
            "Error al revertir actualización:",
            rollbackError
          );
        }
      }

      console.error(
        "Error al actualizar estado de suscripción:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "Error al actualizar la suscripción",
      });
    } finally {
      if (connection) {
        connection.release();
      }
    }
  };

/* =====================================================
   ACTUALIZAR RENOVACIÓN
   PUT /api/admin/suscripciones/:id/renovacion
===================================================== */

const actualizarRenovacion =
  async (req, res) => {
    try {
      const idSuscripcion =
        obtenerIdValido(
          req.params.id
        );

      const renovacion =
        Number(
          req.body
            ?.renovacion_automatica
        );

      if (!idSuscripcion) {
        return res.status(400).json({
          mensaje:
            "El identificador de la suscripción no es válido",
        });
      }

      if (
        ![0, 1].includes(
          renovacion
        )
      ) {
        return res.status(400).json({
          mensaje:
            "El valor de renovación no es válido",
        });
      }

      const [suscripciones] =
        await pool.query(
          `
          SELECT
            id_suscripcion,
            estado

          FROM suscripciones

          WHERE
            id_suscripcion = ?

          LIMIT 1
          `,
          [
            idSuscripcion,
          ]
        );

      if (
        suscripciones.length === 0
      ) {
        return res.status(404).json({
          mensaje:
            "Suscripción no encontrada",
        });
      }

      if (
        renovacion === 1 &&
        [
          "cancelada",
          "vencida",
        ].includes(
          suscripciones[0].estado
        )
      ) {
        return res.status(400).json({
          mensaje:
            "No puedes activar la renovación de una suscripción cancelada o vencida",
        });
      }

      await pool.query(
        `
        UPDATE suscripciones

        SET
          renovacion_automatica = ?,
          updated_at = NOW()

        WHERE
          id_suscripcion = ?
        `,
        [
          renovacion,
          idSuscripcion,
        ]
      );

      return res.status(200).json({
        mensaje:
          renovacion === 1
            ? "Renovación automática activada"
            : "Renovación automática desactivada",
      });
    } catch (error) {
      console.error(
        "Error al actualizar renovación:",
        error
      );

      return res.status(500).json({
        mensaje:
          error.sqlMessage ||
          error.message ||
          "Error al actualizar la renovación",
      });
    }
  };

module.exports = {
  obtenerEstadisticasSuscripciones,
  obtenerSuscripciones,
  obtenerSuscripcion,
  actualizarEstadoSuscripcion,
  actualizarRenovacion,
};