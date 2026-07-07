const express = require("express");
const cors = require("cors");
const path = require("path");

const plantasRoutes = require("./routes/plantas.routes");
const favoritosRoutes = require("./routes/favoritos.routes");
const categoriasRoutes = require("./routes/categorias.routes");
const authRoutes = require("./routes/auth.routes");
const adminPlantasRoutes = require("./routes/admin.plantas.routes");
const sintomasRoutes = require("./routes/sintomas.routes");
const revisionesRoutes = require("./routes/revisiones.routes");
const investigadorRoutes = require("./routes/investigador.routes");
const adminDashboardRoutes = require("./routes/admin.dashboard.routes");
const adminInvestigadoresRoutes = require("./routes/admin.investigadores.routes");
const centrosRoutes = require("./routes/centros.routes");
const adminCentrosRoutes = require("./routes/admin.centros.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/plantas", plantasRoutes);
app.use("/api/favoritos", favoritosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin/plantas", adminPlantasRoutes);
app.use("/api/investigador", investigadorRoutes);
app.use("/api/revisiones", revisionesRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/sintomas", sintomasRoutes);
app.use("/api/admin/investigadores", adminInvestigadoresRoutes);
app.use("/api/centros", centrosRoutes);
app.use("/api/admin/centros", adminCentrosRoutes);
app.get("/", (req, res) => {
  res.send("API de HerbaIA funcionando");
});

module.exports = app;