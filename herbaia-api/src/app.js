const express = require("express");
const cors = require("cors");
const path = require("path");

const plantasRoutes = require(
  "./routes/plantas.routes"
);

const historialRoutes = require(
  "./routes/historial.routes"
);

const favoritosRoutes = require(
  "./routes/favoritos.routes"
);

const categoriasRoutes = require(
  "./routes/categorias.routes"
);

const authRoutes = require(
  "./routes/auth.routes"
);

const adminPlantasRoutes = require(
  "./routes/admin.plantas.routes"
);

const sintomasRoutes = require(
  "./routes/sintomas.routes"
);

const revisionesRoutes = require(
  "./routes/revisiones.routes"
);

const investigadorRoutes = require(
  "./routes/investigador.routes"
);

const adminDashboardRoutes = require(
  "./routes/admin.dashboard.routes"
);

const adminInvestigadoresRoutes = require(
  "./routes/admin.investigadores.routes"
);

const centrosRoutes = require(
  "./routes/centros.routes"
);

const adminCentrosRoutes = require(
  "./routes/admin.centros.routes"
);

const adminConfiguracionRoutes = require(
  "./routes/admin.configuracion.routes"
);

const configuracionRoutes = require(
  "./routes/configuracion.routes"
);

const notificacionesRoutes = require(
  "./routes/notificaciones.routes"
);

const adminUsuariosRoutes = require(
  "./routes/admin.usuarios.routes"
);

const adminSuscripcionesRoutes = require(
  "./routes/admin.suscripciones.routes"
);

const premiumRoutes = require(
  "./routes/premium.routes"
);

const {
  webhookStripe,
} = require(
  "./controllers/premium.controller"
);

const {
  verificarEstadoSistema,
} = require(
  "./middlewares/estadoSistema.middleware"
);

const iaRoutes = require("./routes/ia.routes");

const app = express();

/* =====================================================
   CORS
===================================================== */

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

/* =====================================================
   WEBHOOK DE STRIPE
   Debe ir antes de express.json()
===================================================== */

app.post(
  "/api/premium/webhook",
  express.raw({
    type: "application/json",
  }),
  webhookStripe
);

/* =====================================================
   JSON PARA LAS DEMÁS RUTAS
===================================================== */

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

/* =====================================================
   ARCHIVOS ESTÁTICOS
===================================================== */

app.use(
  "/uploads",
  express.static(
    path.join(
      __dirname,
      "../uploads"
    )
  )
);

/* =====================================================
   RUTA DE PRUEBA
===================================================== */

app.get(
  "/",
  (req, res) => {
    return res.status(200).send(
      "API de Yolia funcionando"
    );
  }
);

/* =====================================================
   AUTENTICACIÓN
   Debe estar disponible incluso en mantenimiento
===================================================== */

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/ia",
  iaRoutes
);

/* =====================================================
   CONFIGURACIÓN PÚBLICA
   Debe estar disponible incluso en mantenimiento
===================================================== */

app.use(
  "/api/configuracion",
  configuracionRoutes
);

/* =====================================================
   RUTAS ADMINISTRATIVAS
   Deben estar antes del middleware de mantenimiento
===================================================== */

app.use(
  "/api/admin/plantas",
  adminPlantasRoutes
);

app.use(
  "/api/admin/dashboard",
  adminDashboardRoutes
);

app.use(
  "/api/admin/investigadores",
  adminInvestigadoresRoutes
);

app.use(
  "/api/admin/centros",
  adminCentrosRoutes
);

app.use(
  "/api/admin/configuracion",
  adminConfiguracionRoutes
);

app.use(
  "/api/admin/usuarios",
  adminUsuariosRoutes
);

app.use(
  "/api/admin/suscripciones",
  adminSuscripcionesRoutes
);

/* =====================================================
   VERIFICAR ESTADO GENERAL DEL SISTEMA
   Desde aquí se bloquean rutas normales cuando:
   - estado_sistema = mantenimiento
   - estado_sistema = inactivo
===================================================== */

app.use(
  verificarEstadoSistema
);

/* =====================================================
   RUTAS GENERALES
===================================================== */

app.use(
  "/api/plantas",
  plantasRoutes
);

app.use(
  "/api/favoritos",
  favoritosRoutes
);

app.use(
  "/api/historial",
  historialRoutes
);


app.use(
  "/api/categorias",
  categoriasRoutes
);

app.use(
  "/api/sintomas",
  sintomasRoutes
);

app.use(
  "/api/revisiones",
  revisionesRoutes
);

app.use(
  "/api/investigador",
  investigadorRoutes
);

app.use(
  "/api/centros",
  centrosRoutes
);

app.use(
  "/api/notificaciones",
  notificacionesRoutes
);

/* =====================================================
   PREMIUM
   El webhook ya fue declarado arriba.
   premium.routes.js no debe volver a declarar el webhook.
===================================================== */

app.use(
  "/api/premium",
  premiumRoutes
);

/* =====================================================
   RUTA NO ENCONTRADA
===================================================== */

app.use(
  (req, res) => {
    return res.status(404).json({
      mensaje:
        "Ruta no encontrada",
      ruta:
        req.originalUrl,
    });
  }
);

/* =====================================================
   MANEJADOR GENERAL DE ERRORES
===================================================== */

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "Error general de la API:",
      error
    );

    if (
      res.headersSent
    ) {
      return next(
        error
      );
    }

    return res.status(
      error.status || 500
    ).json({
      mensaje:
        error.message ||
        "Ocurrió un error interno en el servidor",
    });
  }
);

module.exports = app;