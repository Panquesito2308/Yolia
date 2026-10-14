const pool = require("../config/db");
const stripe = require("../config/stripe");

/* =====================================================
   CONFIGURACIÓN
===================================================== */

const obtenerConfiguracion = () => {
  return {
    frontendUrl:
      process.env.FRONTEND_URL
        ?.trim()
        .replace(/\/+$/, "") || "",

    webhookSecret:
      process.env.STRIPE_WEBHOOK_SECRET
        ?.trim() || "",

    pricePremium:
      process.env.STRIPE_PRICE_PREMIUM
        ?.trim() || "",
  };
};

/* =====================================================
   FUNCIONES AUXILIARES
===================================================== */

const convertirFechaMySQL = (valor) => {
  if (!valor) {
    return null;
  }

  const fecha =
    typeof valor === "number"
      ? new Date(valor * 1000)
      : new Date(valor);

  if (Number.isNaN(fecha.getTime())) {
    return null;
  }

  return fecha
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
};

const obtenerIdStripe = (valor) => {
  if (!valor) {
    return null;
  }

  if (typeof valor === "string") {
    return valor;
  }

  return valor.id || null;
};

const obtenerPeriodoSuscripcion = (
  suscripcionStripe
) => {
  const primerItem =
    suscripcionStripe?.items?.data?.[0];

  const inicio =
    suscripcionStripe?.current_period_start ||
    primerItem?.current_period_start ||
    null;

  const fin =
    suscripcionStripe?.current_period_end ||
    primerItem?.current_period_end ||
    null;

  return {
    fechaInicio:
      convertirFechaMySQL(inicio),

    fechaFin:
      convertirFechaMySQL(fin),
  };
};

const convertirEstadoSuscripcion = (
  estadoStripe
) => {
  const estados = {
    incomplete: "pendiente",
    trialing: "activa",
    active: "activa",
    past_due: "pausada",
    paused: "pausada",
    unpaid: "pausada",
    canceled: "cancelada",
    incomplete_expired: "vencida",
  };

  return (
    estados[
      String(
        estadoStripe || ""
      ).toLowerCase()
    ] || "pendiente"
  );
};

const estadoOtorgaPremium = (
  estadoStripe
) => {
  return [
    "active",
    "trialing",
  ].includes(
    String(
      estadoStripe || ""
    ).toLowerCase()
  );
};

const obtenerIdSuscripcionFactura = (
  factura
) => {
  return (
    obtenerIdStripe(
      factura?.subscription
    ) ||
    obtenerIdStripe(
      factura?.parent
        ?.subscription_details
        ?.subscription
    ) ||
    null
  );
};

const obtenerIdIntentoPago = (
  factura
) => {
  return (
    obtenerIdStripe(
      factura?.payment_intent
    ) ||
    obtenerIdStripe(
      factura?.payments?.data?.[0]
        ?.payment
        ?.payment_intent
    ) ||
    null
  );
};

const obtenerIdCargo = (
  factura
) => {
  return (
    obtenerIdStripe(
      factura?.charge
    ) ||
    obtenerIdStripe(
      factura?.payments?.data?.[0]
        ?.payment
        ?.charge
    ) ||
    null
  );
};

const obtenerMetodoPago = async (
  idIntentoPago
) => {
  if (!idIntentoPago) {
    return "stripe";
  }

  try {
    const intento =
      await stripe.paymentIntents.retrieve(
        idIntentoPago
      );

    return (
      intento.payment_method_types?.[0] ||
      "stripe"
    );
  } catch (error) {
    console.warn(
      "No se pudo consultar el método de pago:",
      error.message
    );

    return "stripe";
  }
};

const obtenerSuscripcionLocal = async (
  connection,
  {
    idSuscripcionLocal = null,
    idSuscripcionStripe = null,
    bloquear = false,
  }
) => {
  const bloqueo =
    bloquear
      ? "FOR UPDATE"
      : "";

  if (
    Number.isInteger(
      Number(idSuscripcionLocal)
    ) &&
    Number(idSuscripcionLocal) > 0
  ) {
    const [filas] =
      await connection.query(
        `
        SELECT
          s.id_suscripcion,
          s.id_usuario,
          s.id_plan,
          s.id_cliente_stripe,
          s.id_precio_stripe,
          s.id_suscripcion_stripe,
          s.estado,
          s.fecha_inicio,
          s.fecha_fin,
          s.renovacion_automatica,

          p.nombre AS plan,
          p.precio,
          p.moneda,
          p.duracion_dias

        FROM suscripciones s

        INNER JOIN planes p
          ON p.id_plan = s.id_plan

        WHERE s.id_suscripcion = ?

        LIMIT 1

        ${bloqueo}
        `,
        [
          Number(
            idSuscripcionLocal
          ),
        ]
      );

    if (filas.length > 0) {
      return filas[0];
    }
  }

  if (idSuscripcionStripe) {
    const [filas] =
      await connection.query(
        `
        SELECT
          s.id_suscripcion,
          s.id_usuario,
          s.id_plan,
          s.id_cliente_stripe,
          s.id_precio_stripe,
          s.id_suscripcion_stripe,
          s.estado,
          s.fecha_inicio,
          s.fecha_fin,
          s.renovacion_automatica,

          p.nombre AS plan,
          p.precio,
          p.moneda,
          p.duracion_dias

        FROM suscripciones s

        INNER JOIN planes p
          ON p.id_plan = s.id_plan

        WHERE s.id_suscripcion_stripe = ?

        LIMIT 1

        ${bloqueo}
        `,
        [
          String(
            idSuscripcionStripe
          ),
        ]
      );

    if (filas.length > 0) {
      return filas[0];
    }
  }

  return null;
};

/* =====================================================
   SINCRONIZAR SUSCRIPCIÓN
===================================================== */

const sincronizarSuscripcionStripe =
  async (
    suscripcionStripe,
    {
      idSuscripcionLocal = null,
    } = {}
  ) => {
    let connection;
    let transaccionIniciada = false;

    try {
      connection =
        await pool.getConnection();

      await connection.beginTransaction();
      transaccionIniciada = true;

      const idStripe =
        suscripcionStripe.id;

      const idCliente =
        obtenerIdStripe(
          suscripcionStripe.customer
        );

      const idPrecio =
        suscripcionStripe
          ?.items
          ?.data?.[0]
          ?.price
          ?.id || null;

      const estadoLocal =
        convertirEstadoSuscripcion(
          suscripcionStripe.status
        );

      const premiumActivo =
        estadoOtorgaPremium(
          suscripcionStripe.status
        );

      const {
        fechaInicio,
        fechaFin,
      } =
        obtenerPeriodoSuscripcion(
          suscripcionStripe
        );

      const renovacionAutomatica =
        suscripcionStripe
          .cancel_at_period_end
          ? 0
          : 1;

      const suscripcionLocal =
        await obtenerSuscripcionLocal(
          connection,
          {
            idSuscripcionLocal:
              idSuscripcionLocal ||
              Number(
                suscripcionStripe
                  ?.metadata
                  ?.id_suscripcion_local
              ) ||
              null,

            idSuscripcionStripe:
              idStripe,

            bloquear: true,
          }
        );

      if (!suscripcionLocal) {
        await connection.rollback();
        transaccionIniciada = false;

        console.warn(
          "No se encontró la suscripción local:",
          {
            idStripe,
            idSuscripcionLocal,
          }
        );

        return null;
      }

      await connection.query(
        `
        UPDATE suscripciones

        SET
          proveedor = 'stripe',
          id_cliente_stripe = ?,
          id_precio_stripe = ?,
          id_suscripcion_stripe = ?,
          estado = ?,
          fecha_inicio =
            COALESCE(
              ?,
              fecha_inicio
            ),
          fecha_fin =
            COALESCE(
              ?,
              fecha_fin
            ),
          renovacion_automatica = ?,
          updated_at = NOW()

        WHERE id_suscripcion = ?
        `,
        [
          idCliente,
          idPrecio,
          idStripe,
          estadoLocal,
          fechaInicio,
          fechaFin,
          renovacionAutomatica,
          suscripcionLocal
            .id_suscripcion,
        ]
      );

      await connection.query(
        `
        UPDATE usuarios

        SET
          id_cliente_stripe =
            COALESCE(
              ?,
              id_cliente_stripe
            ),

          es_premium = ?,

          fecha_inicio_premium =
            CASE
              WHEN ? = 1
                THEN COALESCE(
                  ?,
                  fecha_inicio_premium,
                  NOW()
                )
              ELSE fecha_inicio_premium
            END,

          fecha_fin_premium =
            CASE
              WHEN ? = 1
                THEN COALESCE(
                  ?,
                  fecha_fin_premium
                )
              ELSE COALESCE(
                ?,
                fecha_fin_premium
              )
            END,

          updated_at = NOW()

        WHERE id_usuario = ?
        `,
        [
          idCliente,
          premiumActivo ? 1 : 0,
          premiumActivo ? 1 : 0,
          fechaInicio,
          premiumActivo ? 1 : 0,
          fechaFin,
          fechaFin,
          suscripcionLocal.id_usuario,
        ]
      );

      await connection.commit();
      transaccionIniciada = false;

      return {
        ...suscripcionLocal,
        estado: estadoLocal,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      };
    } catch (error) {
      if (
        connection &&
        transaccionIniciada
      ) {
        await connection.rollback();
      }

      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  };

/* =====================================================
   PLANES
===================================================== */

/**
 * GET /api/premium/planes
 */
const listarPlanes = async (
  req,
  res
) => {
  try {
    const [planes] =
      await pool.query(
        `
        SELECT
          id_plan,
          id_precio_stripe,
          nombre,
          descripcion,
          precio,
          moneda,
          duracion_dias,
          escaneos_ilimitados,
          sin_anuncios,
          ia_premium,
          activo

        FROM planes

        WHERE activo = 1

        ORDER BY precio ASC
        `
      );

    return res.status(200).json(
      planes
    );
  } catch (error) {
    console.error(
      "Error al listar planes:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudieron cargar los planes Premium",
    });
  }
};

/* =====================================================
   MI SUSCRIPCIÓN
===================================================== */

/**
 * GET /api/premium/mi-suscripcion
 */
const obtenerMiSuscripcion = async (
  req,
  res
) => {
  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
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
          s.id_cliente_stripe,
          s.id_precio_stripe,
          s.id_suscripcion_stripe,
          s.estado,
          s.fecha_inicio,
          s.fecha_fin,
          s.renovacion_automatica,
          s.customer_email,
          s.created_at,
          s.updated_at,

          p.nombre AS plan,
          p.descripcion,
          p.precio,
          p.moneda,
          p.duracion_dias,
          p.escaneos_ilimitados,
          p.sin_anuncios,
          p.ia_premium

        FROM suscripciones s

        INNER JOIN planes p
          ON p.id_plan = s.id_plan

        WHERE s.id_usuario = ?

        ORDER BY
          FIELD(
            s.estado,
            'activa',
            'autorizada',
            'pendiente',
            'pausada',
            'cancelada',
            'vencida'
          ),
          s.id_suscripcion DESC

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      suscripciones.length === 0
    ) {
      return res.status(200).json({
        premium: false,
        suscripcion: null,
      });
    }

    const suscripcion =
      suscripciones[0];

    const estadoActivo =
      [
        "activa",
        "autorizada",
      ].includes(
        suscripcion.estado
      );

    const fechaValida =
      !suscripcion.fecha_fin ||
      new Date(
        suscripcion.fecha_fin
      ).getTime() >
        Date.now();

    return res.status(200).json({
      premium:
        estadoActivo &&
        fechaValida,

      suscripcion,
    });
  } catch (error) {
    console.error(
      "Error al obtener suscripción:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo consultar tu suscripción",
    });
  }
};

/* =====================================================
   HISTORIAL DE PAGOS
===================================================== */

/**
 * GET /api/premium/mis-pagos
 */
const obtenerMisPagos = async (
  req,
  res
) => {
  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const [pagos] =
      await pool.query(
        `
        SELECT
          pg.id_pago,
          pg.id_suscripcion,
          pg.id_pago_stripe,
          pg.id_factura_stripe,
          pg.id_intento_pago_stripe,
          pg.id_sesion_checkout_stripe,
          pg.referencia_externa,
          pg.monto,
          pg.moneda,
          pg.metodo_pago,
          pg.estado,
          pg.fecha_pago,
          pg.created_at,
          pg.updated_at,

          s.estado
            AS estado_suscripcion,

          s.fecha_inicio,
          s.fecha_fin,

          p.id_plan,
          p.nombre AS plan

        FROM pagos pg

        INNER JOIN suscripciones s
          ON s.id_suscripcion =
             pg.id_suscripcion

        INNER JOIN planes p
          ON p.id_plan =
             s.id_plan

        WHERE s.id_usuario = ?

        ORDER BY
          COALESCE(
            pg.fecha_pago,
            pg.created_at
          ) DESC,
          pg.id_pago DESC
        `,
        [idUsuario]
      );

    const resumen =
      pagos.reduce(
        (
          acumulador,
          pago
        ) => {
          acumulador.total += 1;

          const estado =
            String(
              pago.estado || ""
            );

          if (estado === "aprobado") {
            acumulador.aprobados += 1;

            acumulador.total_pagado +=
              Number(
                pago.monto
              ) || 0;
          }

          if (
            [
              "pendiente",
              "en_proceso",
            ].includes(estado)
          ) {
            acumulador.pendientes += 1;
          }

          if (
            [
              "rechazado",
              "cancelado",
            ].includes(estado)
          ) {
            acumulador.rechazados += 1;
          }

          if (
            estado === "reembolsado"
          ) {
            acumulador.reembolsados += 1;
          }

          return acumulador;
        },
        {
          total: 0,
          aprobados: 0,
          pendientes: 0,
          rechazados: 0,
          reembolsados: 0,
          total_pagado: 0,
        }
      );

    return res.status(200).json({
      pagos,

      resumen: {
        ...resumen,

        moneda:
          pagos[0]?.moneda ||
          "MXN",
      },
    });
  } catch (error) {
    console.error(
      "Error al obtener historial de pagos:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo consultar el historial de pagos",
    });
  }
};

/* =====================================================
   CREAR CHECKOUT
===================================================== */

/**
 * POST /api/premium/crear-suscripcion
 */
const crearSuscripcion = async (
  req,
  res
) => {
  let connection;
  let idSuscripcionLocal = null;

  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    const idPlan =
      Number(
        req.body?.id_plan
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    if (
      !Number.isInteger(idPlan) ||
      idPlan <= 0
    ) {
      return res.status(400).json({
        mensaje:
          "Selecciona un plan válido",
      });
    }

    const configuracion =
      obtenerConfiguracion();

    if (!configuracion.frontendUrl) {
      return res.status(500).json({
        mensaje:
          "FRONTEND_URL no está configurado",
      });
    }

    connection =
      await pool.getConnection();

    const [usuarios] =
      await connection.query(
        `
        SELECT
          id_usuario,
          nombre,
          email,
          id_cliente_stripe

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      usuarios.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    const usuario = usuarios[0];

    if (!usuario.email) {
      return res.status(400).json({
        mensaje:
          "Tu cuenta necesita un correo electrónico para contratar Premium",
      });
    }

    const [planes] =
      await connection.query(
        `
        SELECT
          id_plan,
          id_precio_stripe,
          nombre,
          descripcion,
          precio,
          moneda,
          duracion_dias

        FROM planes

        WHERE
          id_plan = ?
          AND activo = 1

        LIMIT 1
        `,
        [idPlan]
      );

    if (
      planes.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "El plan seleccionado no existe o no está disponible",
      });
    }

    const plan = planes[0];

    const idPrecioStripe =
      plan.id_precio_stripe ||
      configuracion.pricePremium;

    if (!idPrecioStripe) {
      return res.status(503).json({
        mensaje:
          "El precio de Stripe todavía no está configurado",
      });
    }

    const [existentes] =
      await connection.query(
        `
        SELECT
          id_suscripcion,
          estado,
          id_suscripcion_stripe

        FROM suscripciones

        WHERE
          id_usuario = ?
          AND estado IN (
            'autorizada',
            'activa',
            'pausada'
          )

        ORDER BY id_suscripcion DESC

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      existentes.length > 0
    ) {
      const existente =
        existentes[0];

      return res.status(409).json({
        mensaje:
          existente.estado === "activa"
            ? "Ya tienes una suscripción Premium activa"
            : "Ya tienes una suscripción Premium en proceso",

        suscripcion: existente,
      });
    }

    let idClienteStripe =
      usuario.id_cliente_stripe;

    if (!idClienteStripe) {
      const cliente =
        await stripe.customers.create({
          name: usuario.nombre,
          email: usuario.email,

          metadata: {
            id_usuario:
              String(idUsuario),
          },
        });

      idClienteStripe =
        cliente.id;

      await connection.query(
        `
        UPDATE usuarios

        SET
          id_cliente_stripe = ?,
          updated_at = NOW()

        WHERE id_usuario = ?
        `,
        [
          idClienteStripe,
          idUsuario,
        ]
      );
    }

    const [resultado] =
      await connection.query(
        `
        INSERT INTO suscripciones (
          id_usuario,
          id_plan,
          proveedor,
          id_cliente_stripe,
          id_precio_stripe,
          estado,
          renovacion_automatica,
          customer_email
        )
        VALUES (
          ?,
          ?,
          'stripe',
          ?,
          ?,
          'pendiente',
          1,
          ?
        )
        `,
        [
          idUsuario,
          idPlan,
          idClienteStripe,
          idPrecioStripe,
          usuario.email,
        ]
      );

    idSuscripcionLocal =
      resultado.insertId;

    const referenciaExterna =
      `yolia_suscripcion_${idSuscripcionLocal}`;

    const sesion =
      await stripe.checkout.sessions.create({
        mode: "subscription",

        customer:
          idClienteStripe,

        client_reference_id:
          String(
            idSuscripcionLocal
          ),

        line_items: [
          {
            price:
              idPrecioStripe,

            quantity: 1,
          },
        ],

        success_url:
          `${configuracion.frontendUrl}` +
          `/premium/resultado` +
          `?success=true` +
          `&session_id={CHECKOUT_SESSION_ID}`,

        cancel_url:
          `${configuracion.frontendUrl}` +
          `/premium/resultado` +
          `?cancel=true`,

        metadata: {
          id_usuario:
            String(idUsuario),

          id_plan:
            String(idPlan),

          id_suscripcion_local:
            String(
              idSuscripcionLocal
            ),
        },

        subscription_data: {
          metadata: {
            id_usuario:
              String(idUsuario),

            id_plan:
              String(idPlan),

            id_suscripcion_local:
              String(
                idSuscripcionLocal
              ),
          },
        },

        locale: "es",

        allow_promotion_codes: false,
      });

    return res.status(201).json({
      mensaje:
        "Sesión de pago creada correctamente",

      id_suscripcion:
        idSuscripcionLocal,

      id_sesion_checkout:
        sesion.id,

      enlace_pago:
        sesion.url,

      url:
        sesion.url,
    });
  } catch (error) {
    console.error(
      "Error al crear Checkout de Stripe:",
      error
    );

    if (
      connection &&
      idSuscripcionLocal
    ) {
      try {
        await connection.query(
          `
          DELETE FROM suscripciones
          WHERE
            id_suscripcion = ?
            AND estado = 'pendiente'
            AND id_suscripcion_stripe
              IS NULL
          `,
          [
            idSuscripcionLocal,
          ]
        );
      } catch (errorLimpieza) {
        console.error(
          "No se pudo limpiar la suscripción pendiente:",
          errorLimpieza
        );
      }
    }

    return res.status(
      error.statusCode || 500
    ).json({
      mensaje:
        error.message ||
        "No se pudo crear la sesión de Stripe",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

/* =====================================================
   CANCELAR RENOVACIÓN
===================================================== */

/**
 * PUT /api/premium/cancelar
 */
const cancelarSuscripcion = async (
  req,
  res
) => {
  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const [suscripciones] =
      await pool.query(
        `
        SELECT
          id_suscripcion,
          id_suscripcion_stripe,
          estado,
          fecha_fin

        FROM suscripciones

        WHERE
          id_usuario = ?
          AND estado IN (
            'autorizada',
            'activa',
            'pausada'
          )

        ORDER BY id_suscripcion DESC

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      suscripciones.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "No tienes una suscripción activa para cancelar",
      });
    }

    const suscripcion =
      suscripciones[0];

    if (
      !suscripcion
        .id_suscripcion_stripe
    ) {
      return res.status(400).json({
        mensaje:
          "La suscripción todavía no está vinculada con Stripe",
      });
    }

    const suscripcionStripe =
      await stripe.subscriptions.update(
        suscripcion
          .id_suscripcion_stripe,
        {
          cancel_at_period_end:
            true,
        }
      );

    const {
      fechaFin,
    } =
      obtenerPeriodoSuscripcion(
        suscripcionStripe
      );

    await pool.query(
      `
      UPDATE suscripciones

      SET
        renovacion_automatica = 0,
        fecha_fin =
          COALESCE(
            ?,
            fecha_fin
          ),
        updated_at = NOW()

      WHERE id_suscripcion = ?
      `,
      [
        fechaFin,
        suscripcion.id_suscripcion,
      ]
    );

    await pool.query(
      `
      UPDATE usuarios

      SET
        fecha_fin_premium =
          COALESCE(
            ?,
            fecha_fin_premium
          ),
        updated_at = NOW()

      WHERE id_usuario = ?
      `,
      [
        fechaFin,
        idUsuario,
      ]
    );

    return res.status(200).json({
      mensaje:
        "La renovación fue cancelada. Conservarás Premium hasta que termine el periodo pagado.",

      fecha_fin:
        fechaFin,
    });
  } catch (error) {
    console.error(
      "Error al cancelar suscripción:",
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      mensaje:
        error.message ||
        "No se pudo cancelar la suscripción",
    });
  }
};

/* =====================================================
   PROCESAR CHECKOUT COMPLETADO
===================================================== */

const procesarCheckoutCompletado =
  async (
    sesion
  ) => {
    const idSuscripcionStripe =
      obtenerIdStripe(
        sesion.subscription
      );

    const idSuscripcionLocal =
      Number(
        sesion
          ?.metadata
          ?.id_suscripcion_local ||
        sesion.client_reference_id
      );

    if (!idSuscripcionStripe) {
      console.warn(
        "Checkout completado sin suscripción:",
        sesion.id
      );

      return;
    }

    const suscripcionStripe =
      await stripe.subscriptions.retrieve(
        idSuscripcionStripe,
        {
          expand: [
            "items.data.price",
          ],
        }
      );

    await sincronizarSuscripcionStripe(
      suscripcionStripe,
      {
        idSuscripcionLocal:
          Number.isInteger(
            idSuscripcionLocal
          )
            ? idSuscripcionLocal
            : null,
      }
    );
  };

/* =====================================================
   PROCESAR FACTURA PAGADA
===================================================== */

const procesarFacturaPagada =
  async (
    factura
  ) => {
    const idSuscripcionStripe =
      obtenerIdSuscripcionFactura(
        factura
      );

    if (!idSuscripcionStripe) {
      console.warn(
        "Factura pagada sin suscripción:",
        factura.id
      );

      return;
    }

    const suscripcionStripe =
      await stripe.subscriptions.retrieve(
        idSuscripcionStripe,
        {
          expand: [
            "items.data.price",
          ],
        }
      );

    const suscripcionLocal =
      await sincronizarSuscripcionStripe(
        suscripcionStripe
      );

    if (!suscripcionLocal) {
      return;
    }

    const idIntentoPago =
      obtenerIdIntentoPago(
        factura
      );

    const idCargo =
      obtenerIdCargo(
        factura
      );

    const idPagoStripe =
      idCargo ||
      idIntentoPago ||
      factura.id;

    const metodoPago =
      await obtenerMetodoPago(
        idIntentoPago
      );

    const monto =
      Number(
        factura.amount_paid || 0
      ) / 100;

    const moneda =
      String(
        factura.currency || "mxn"
      ).toUpperCase();

    const fechaPago =
      convertirFechaMySQL(
        factura.status_transitions
          ?.paid_at ||
        factura.created
      );

    await pool.query(
      `
      INSERT INTO pagos (
        id_suscripcion,
        id_pago_stripe,
        id_factura_stripe,
        id_intento_pago_stripe,
        referencia_externa,
        monto,
        moneda,
        metodo_pago,
        estado,
        fecha_pago,
        respuesta_stripe
      )
      VALUES (
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        'aprobado',
        ?,
        ?
      )

      ON DUPLICATE KEY UPDATE
        id_factura_stripe =
          VALUES(
            id_factura_stripe
          ),

        id_intento_pago_stripe =
          VALUES(
            id_intento_pago_stripe
          ),

        monto =
          VALUES(monto),

        moneda =
          VALUES(moneda),

        metodo_pago =
          VALUES(
            metodo_pago
          ),

        estado = 'aprobado',

        fecha_pago =
          VALUES(fecha_pago),

        respuesta_stripe =
          VALUES(
            respuesta_stripe
          ),

        updated_at = NOW()
      `,
      [
        suscripcionLocal
          .id_suscripcion,

        idPagoStripe,
        factura.id,
        idIntentoPago,

        `yolia_suscripcion_${suscripcionLocal.id_suscripcion}`,

        monto,
        moneda,
        metodoPago,
        fechaPago,

        JSON.stringify(
          factura
        ),
      ]
    );
  };

/* =====================================================
   PROCESAR FACTURA FALLIDA
===================================================== */

const procesarFacturaFallida =
  async (
    factura
  ) => {
    const idSuscripcionStripe =
      obtenerIdSuscripcionFactura(
        factura
      );

    if (!idSuscripcionStripe) {
      return;
    }

    const suscripcionStripe =
      await stripe.subscriptions.retrieve(
        idSuscripcionStripe,
        {
          expand: [
            "items.data.price",
          ],
        }
      );

    const suscripcionLocal =
      await sincronizarSuscripcionStripe(
        suscripcionStripe
      );

    if (!suscripcionLocal) {
      return;
    }

    const idIntentoPago =
      obtenerIdIntentoPago(
        factura
      );

    const idPagoStripe =
      idIntentoPago ||
      factura.id;

    const monto =
      Number(
        factura.amount_due || 0
      ) / 100;

    const moneda =
      String(
        factura.currency || "mxn"
      ).toUpperCase();

    await pool.query(
      `
      INSERT INTO pagos (
        id_suscripcion,
        id_pago_stripe,
        id_factura_stripe,
        id_intento_pago_stripe,
        referencia_externa,
        monto,
        moneda,
        metodo_pago,
        estado,
        fecha_pago,
        respuesta_stripe
      )
      VALUES (
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        ?,
        'stripe',
        'rechazado',
        NULL,
        ?
      )

      ON DUPLICATE KEY UPDATE
        estado = 'rechazado',

        respuesta_stripe =
          VALUES(
            respuesta_stripe
          ),

        updated_at = NOW()
      `,
      [
        suscripcionLocal
          .id_suscripcion,

        idPagoStripe,
        factura.id,
        idIntentoPago,

        `yolia_suscripcion_${suscripcionLocal.id_suscripcion}`,

        monto,
        moneda,

        JSON.stringify(
          factura
        ),
      ]
    );
  };

/* =====================================================
   WEBHOOK STRIPE
===================================================== */

/**
 * POST /api/premium/webhook
 *
 * Debe recibir express.raw().
 */
const webhookStripe = async (
  req,
  res
) => {
  const configuracion =
    obtenerConfiguracion();

  const firma =
    req.headers[
      "stripe-signature"
    ];

  if (
    !configuracion.webhookSecret
  ) {
    console.error(
      "STRIPE_WEBHOOK_SECRET no está configurado"
    );

    return res.status(503).json({
      mensaje:
        "El webhook de Stripe no está configurado",
    });
  }

  if (!firma) {
    return res.status(400).json({
      mensaje:
        "La petición no contiene la firma de Stripe",
    });
  }

  let evento;

  try {
    evento =
      stripe.webhooks.constructEvent(
        req.body,
        firma,
        configuracion.webhookSecret
      );
  } catch (error) {
    console.warn(
      "Firma de Stripe inválida:",
      error.message
    );

    return res.status(400).send(
      `Webhook Error: ${error.message}`
    );
  }

  try {
    switch (evento.type) {
      case "checkout.session.completed":
        await procesarCheckoutCompletado(
          evento.data.object
        );
        break;

      case "checkout.session.expired": {
        const sesion =
          evento.data.object;

        const idSuscripcionLocal =
          Number(
            sesion
              ?.metadata
              ?.id_suscripcion_local ||
            sesion
              .client_reference_id
          );

        if (
          Number.isInteger(
            idSuscripcionLocal
          ) &&
          idSuscripcionLocal > 0
        ) {
          await pool.query(
            `
            UPDATE suscripciones

            SET
              estado = 'cancelada',
              renovacion_automatica = 0,
              updated_at = NOW()

            WHERE
              id_suscripcion = ?
              AND estado = 'pendiente'
            `,
            [
              idSuscripcionLocal,
            ]
          );
        }

        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await sincronizarSuscripcionStripe(
          evento.data.object
        );
        break;

      case "invoice.paid":
      case "invoice.payment_succeeded":
        await procesarFacturaPagada(
          evento.data.object
        );
        break;

      case "invoice.payment_failed":
        await procesarFacturaFallida(
          evento.data.object
        );
        break;

      default:
        console.log(
          "Evento Stripe ignorado:",
          evento.type
        );
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error(
      "Error al procesar webhook de Stripe:",
      error
    );

    return res.status(500).json({
      mensaje:
        "No se pudo procesar el webhook de Stripe",
    });
  }
};

/* =====================================================
   REACTIVAR RENOVACIÓN
===================================================== */

/**
 * PUT /api/premium/reactivar
 */
const reactivarSuscripcion = async (
  req,
  res
) => {
  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const [suscripciones] =
      await pool.query(
        `
        SELECT
          id_suscripcion,
          id_suscripcion_stripe,
          estado,
          renovacion_automatica,
          fecha_fin

        FROM suscripciones

        WHERE
          id_usuario = ?
          AND estado IN (
            'activa',
            'autorizada',
            'pausada'
          )
          AND id_suscripcion_stripe IS NOT NULL

        ORDER BY id_suscripcion DESC

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      suscripciones.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "No se encontró una suscripción que pueda reactivarse",
      });
    }

    const suscripcion =
      suscripciones[0];

    const suscripcionStripe =
      await stripe.subscriptions.update(
        suscripcion.id_suscripcion_stripe,
        {
          cancel_at_period_end: false,
        }
      );

    const {
      fechaFin,
    } =
      obtenerPeriodoSuscripcion(
        suscripcionStripe
      );

    await pool.query(
      `
      UPDATE suscripciones

      SET
        estado = 'activa',
        renovacion_automatica = 1,
        fecha_fin =
          COALESCE(
            ?,
            fecha_fin
          ),
        updated_at = NOW()

      WHERE id_suscripcion = ?
      `,
      [
        fechaFin,
        suscripcion.id_suscripcion,
      ]
    );

    await pool.query(
      `
      UPDATE usuarios

      SET
        es_premium = 1,
        fecha_fin_premium =
          COALESCE(
            ?,
            fecha_fin_premium
          ),
        updated_at = NOW()

      WHERE id_usuario = ?
      `,
      [
        fechaFin,
        idUsuario,
      ]
    );

    return res.status(200).json({
      mensaje:
        "La renovación automática fue reactivada correctamente.",

      fecha_fin:
        fechaFin,
    });
  } catch (error) {
    console.error(
      "Error al reactivar suscripción:",
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      mensaje:
        error.message ||
        "No se pudo reactivar la suscripción",
    });
  }
};

/* =====================================================
   PORTAL DE CLIENTES DE STRIPE
===================================================== */

/**
 * POST /api/premium/portal
 */
const crearPortalCliente = async (
  req,
  res
) => {
  try {
    const idUsuario =
      Number(
        req.usuario?.id_usuario
      );

    if (
      !Number.isInteger(idUsuario) ||
      idUsuario <= 0
    ) {
      return res.status(401).json({
        mensaje:
          "No se pudo identificar al usuario",
      });
    }

    const configuracion =
      obtenerConfiguracion();

    if (!configuracion.frontendUrl) {
      return res.status(500).json({
        mensaje:
          "FRONTEND_URL no está configurado",
      });
    }

    const [usuarios] =
      await pool.query(
        `
        SELECT
          id_usuario,
          email,
          id_cliente_stripe

        FROM usuarios

        WHERE id_usuario = ?

        LIMIT 1
        `,
        [idUsuario]
      );

    if (
      usuarios.length === 0
    ) {
      return res.status(404).json({
        mensaje:
          "Usuario no encontrado",
      });
    }

    const usuario =
      usuarios[0];

    if (
      !usuario.id_cliente_stripe
    ) {
      return res.status(400).json({
        mensaje:
          "Tu cuenta todavía no está vinculada con Stripe",
      });
    }

    const sesionPortal =
      await stripe.billingPortal.sessions.create({
        customer:
          usuario.id_cliente_stripe,

        return_url:
          `${configuracion.frontendUrl}/premium`,
      });

    return res.status(200).json({
      mensaje:
        "Portal de Stripe creado correctamente",

      url:
        sesionPortal.url,
    });
  } catch (error) {
    console.error(
      "Error al crear portal de Stripe:",
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      mensaje:
        error.message ||
        "No se pudo abrir el portal de Stripe",
    });
  }
};

/* =====================================================
   EXPORTACIONES
===================================================== */

module.exports = {
  listarPlanes,
  obtenerMiSuscripcion,
  obtenerMisPagos,
  crearSuscripcion,
  cancelarSuscripcion,
  reactivarSuscripcion,
  crearPortalCliente,
  webhookStripe,
};