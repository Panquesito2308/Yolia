import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Catalogo from "./pages/Catalogo";
import Escaneo from "./pages/Escaneo";
import Perfil from "./pages/Perfil";
import PlantaDetalle from "./pages/PlantaDetalle";
import Categorias from "./pages/Categorias";
import SobreHerbaIA from "./pages/SobreHerbaIA";
import Consejos from "./pages/Consejos";
import Favoritos from "./pages/Favoritos";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import AdminRoute from "./components/AdminRoute";
import InvestigadorRoute from "./components/InvestigadorRoute";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPlantas from "./pages/admin/AdminPlantas";
import AdminNuevaPlanta from "./pages/admin/AdminNuevaPlanta";
import AdminEditarPlanta from "./pages/admin/AdminEditarPlanta";
import AdminInvestigadores from "./pages/admin/AdminInvestigadores";
import AdminCentros from "./pages/admin/AdminCentros";
import AdminRevisiones from "./pages/admin/AdminRevisiones";
import AdminConfiguracion from "./pages/admin/AdminConfiguracion";

import Revisiones from "./pages/investigador/Revisiones";

import "./styles/categorias.css";

export default function App() {
  const location = useLocation();

  const esPanel =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/investigador");

  return (
    <>
      {!esPanel && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/escaneo" element={<Escaneo />} />
        <Route path="/planta/:id" element={<PlantaDetalle />} />
        <Route path="/sobre" element={<SobreHerbaIA />} />
        <Route path="/consejos" element={<Consejos />} />

        <Route path="/favoritos" element={<ProtectedRoute><Favoritos /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />

        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/plantas" element={<AdminRoute><AdminPlantas /></AdminRoute>} />
        <Route path="/admin/plantas/nueva" element={<AdminRoute><AdminNuevaPlanta /></AdminRoute>} />
        <Route path="/admin/plantas/editar/:id" element={<AdminRoute><AdminEditarPlanta /></AdminRoute>} />

        <Route path="/investigador/revisiones" element={<InvestigadorRoute><Revisiones /></InvestigadorRoute>} />
        <Route path="/admin/investigadores" element={<AdminRoute><AdminInvestigadores /></AdminRoute>}/>
        <Route path="/admin/centros" element={<AdminRoute><AdminCentros /></AdminRoute>  }/>
        <Route
  path="/admin/revisiones"
  element={
    <AdminRoute>
      <AdminRevisiones />
    </AdminRoute>
  }
/>
        <Route path="/admin/configuracion" element={<AdminRoute> <AdminConfiguracion /></AdminRoute>}/></Routes>

      {!esPanel && <Footer />}
    </>
  );
}