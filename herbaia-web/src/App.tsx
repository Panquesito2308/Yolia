import {
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import {
  AlertTriangle,
  Leaf,
  LoaderCircle,
  LogIn,
  RefreshCw,
  Wrench,
} from "lucide-react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import AdminRoute from "./components/AdminRoute";
import InvestigadorRoute from "./components/InvestigadorRoute";
import UsuarioRoute from "./components/UsuarioRoute";

import {
  API_URL,
} from "./config/api";

/* ==========================================
   PÁGINAS PÚBLICAS
========================================== */

import Home from "./pages/Home";
import Catalogo from "./pages/Catalogo";
import Escaneo from "./pages/Escaneo";
import Perfil from "./pages/Perfil";
import PlantaDetalle from "./pages/PlantaDetalle";
import Categorias from "./pages/Categorias";
import SobreHerbaIA from "./pages/SobreHerbaIA";
import Consejos from "./pages/Consejos";
import Favoritos from "./pages/Favoritos";
import GuiaEscaneo from "./pages/GuiaEscaneo";
import Descargar from "./pages/Descargar";

/* ==========================================
   PÁGINAS LEGALES Y SOPORTE
========================================== */

import AvisoPrivacidad from "./pages/AvisoPrivacidad";
import TerminosCondiciones from "./pages/TerminosCondiciones";
import PoliticaCookies from "./pages/PoliticaCookies";
import AvisoMedico from "./pages/AvisoMedico";
import PreguntasFrecuentes from "./pages/PreguntasFrecuentes";
import PoliticaReembolsos from "./pages/PoliticaReembolsos";
import Contacto from "./pages/Contacto";

/* ==========================================
   AUTENTICACIÓN
========================================== */

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";

/* ==========================================
   PREMIUM
========================================== */

import Premium from "./pages/Premium";
import PremiumResultado from "./pages/PremiumResultado";

/* ==========================================
   PANEL DEL ADMINISTRADOR
========================================== */

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPlantas from "./pages/admin/AdminPlantas";
import AdminNuevaPlanta from "./pages/admin/AdminNuevaPlanta";
import AdminSincronizacion from "./pages/admin/AdminSincronizacion";
import AdminEditarPlanta from "./pages/admin/AdminEditarPlanta";
import AdminInvestigadores from "./pages/admin/AdminInvestigadores";
import AdminCentros from "./pages/admin/AdminCentros";
import AdminRevisiones from "./pages/admin/AdminRevisiones";
import AdminConfiguracion from "./pages/admin/AdminConfiguracion";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import AdminSuscripciones from "./pages/admin/AdminSuscripciones";
import AdminPerfil from "./pages/admin/AdminPerfil";

/* ==========================================
   PANEL DEL INVESTIGADOR
========================================== */

import Revisiones from "./pages/investigador/Revisiones";
import InvestigadorInicio from "./pages/investigador/InvestigadorInicio";
import Historial from "./pages/investigador/Historial";
import PerfilInvestigador from "./pages/investigador/Perfil";

import "./styles/categorias.css";

/* ==========================================
   TIPOS
========================================== */

type EstadoSistema =
  | "activo"
  | "mantenimiento"
  | "inactivo";

type ConfiguracionPublica = {
  nombre_plataforma: string;
  estado_sistema: EstadoSistema;
  premium_activo: boolean;
  notificaciones_revision?: boolean;
  advertencia_medica: string;
};

/* ==========================================
   CONFIGURACIÓN PREDETERMINADA
========================================== */

const CONFIGURACION_PREDETERMINADA:
  ConfiguracionPublica = {
  nombre_plataforma: "Yolia",
  estado_sistema: "activo",
  premium_activo: true,
  notificaciones_revision: true,
  advertencia_medica:
    "La información presentada en Yolia es de consulta y apoyo. No sustituye atención médica profesional, diagnóstico ni tratamiento.",
};

/* ==========================================
   APP
========================================== */

export default function App() {
  const location =
    useLocation();

  const [
    configuracion,
    setConfiguracion,
  ] =
    useState<ConfiguracionPublica>(
      CONFIGURACION_PREDETERMINADA
    );

  const [
    cargandoConfiguracion,
    setCargandoConfiguracion,
  ] =
    useState(true);

  const [
    errorConfiguracion,
    setErrorConfiguracion,
  ] =
    useState(false);

  /* ========================================
     DETECTAR PANELES
  ======================================== */

  const esPanel =
    location.pathname.startsWith(
      "/admin"
    ) ||
    location.pathname.startsWith(
      "/investigador"
    );

  const esRutaAdmin =
    location.pathname.startsWith(
      "/admin"
    );

  /*
   * Estas rutas siguen disponibles
   * durante mantenimiento o inactividad.
   */
  const esRutaPermitidaDuranteBloqueo =
    esRutaAdmin ||
    location.pathname === "/login" ||
    location.pathname ===
      "/forgot-password" ||
    location.pathname.startsWith(
      "/reset-password/"
    );

  /* ========================================
     CARGAR CONFIGURACIÓN
  ======================================== */

  useEffect(() => {
    let componenteActivo =
      true;

    const cargarConfiguracion =
      async (): Promise<void> => {
        try {
          setCargandoConfiguracion(
            true
          );

          setErrorConfiguracion(
            false
          );

          const respuesta =
            await fetch(
              `${API_URL}/api/configuracion`,
              {
                method: "GET",

                headers: {
                  Accept:
                    "application/json",

                  "ngrok-skip-browser-warning":
                    "true",
                },

                cache: "no-store",
              }
            );

          if (!respuesta.ok) {
            throw new Error(
              "No se pudo cargar la configuración."
            );
          }

          const data =
            (await respuesta.json()) as
              Partial<ConfiguracionPublica>;

          if (!componenteActivo) {
            return;
          }

          setConfiguracion({
            nombre_plataforma:
              data.nombre_plataforma ||
              "Yolia",

            estado_sistema:
              data.estado_sistema ||
              "activo",

            premium_activo:
              data.premium_activo ??
              true,

            notificaciones_revision:
              data.notificaciones_revision ??
              true,

            advertencia_medica:
              data.advertencia_medica ||
              CONFIGURACION_PREDETERMINADA
                .advertencia_medica,
          });
        } catch (error) {
          console.error(
            "Error al cargar configuración pública:",
            error
          );

          if (!componenteActivo) {
            return;
          }

          setConfiguracion(
            CONFIGURACION_PREDETERMINADA
          );

          setErrorConfiguracion(
            true
          );
        } finally {
          if (componenteActivo) {
            setCargandoConfiguracion(
              false
            );
          }
        }
      };

    void cargarConfiguracion();

    return () => {
      componenteActivo =
        false;
    };
  }, []);

  /* ========================================
     PANTALLA DE CARGA
  ======================================== */

  if (
    cargandoConfiguracion &&
    !esRutaAdmin
  ) {
    return (
      <PantallaCarga />
    );
  }

  /* ========================================
     MANTENIMIENTO
  ======================================== */

  if (
    configuracion.estado_sistema ===
      "mantenimiento" &&
    !esRutaPermitidaDuranteBloqueo
  ) {
    return (
      <EstadoSistemaPage
        tipo="mantenimiento"
        nombre={
          configuracion.nombre_plataforma
        }
      />
    );
  }

  /* ========================================
     INACTIVO
  ======================================== */

  if (
    configuracion.estado_sistema ===
      "inactivo" &&
    !esRutaPermitidaDuranteBloqueo
  ) {
    return (
      <EstadoSistemaPage
        tipo="inactivo"
        nombre={
          configuracion.nombre_plataforma
        }
      />
    );
  }

  /* ========================================
     APLICACIÓN NORMAL
  ======================================== */

  return (
    <>
      {!esPanel && <Navbar />}

      {errorConfiguracion && (
        <div
          style={{
            position:
              "fixed",

            right:
              "18px",

            bottom:
              "18px",

            zIndex:
              9999,

            padding:
              "10px 14px",

            borderRadius:
              "12px",

            background:
              "#fff4dc",

            color:
              "#725615",

            boxShadow:
              "0 10px 30px rgba(0,0,0,.12)",

            fontSize:
              "13px",

            fontWeight:
              700,
          }}
        >
          No se pudo verificar la
          configuración del sistema.
        </div>
      )}

      <Routes>
        {/* ==========================================
            PÚBLICAS
        ========================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/catalogo"
          element={<Catalogo />}
        />

        <Route
          path="/categorias"
          element={<Categorias />}
        />

        <Route
          path="/escaneo"
          element={<Escaneo />}
        />

        <Route
          path="/planta/:id"
          element={<PlantaDetalle />}
        />

        <Route
          path="/sobre"
          element={<SobreHerbaIA />}
        />

        <Route
          path="/consejos"
          element={<Consejos />}
        />

        <Route
          path="/guia-escaneo"
          element={<GuiaEscaneo />}
        />

        <Route
          path="/descargar"
          element={<Descargar />}
        />

        {/* ==========================================
            LEGALES
        ========================================== */}

        <Route
          path="/privacidad"
          element={<AvisoPrivacidad />}
        />

        <Route
          path="/terminos"
          element={<TerminosCondiciones />}
        />

        <Route
          path="/cookies"
          element={<PoliticaCookies />}
        />

        <Route
          path="/aviso-medico"
          element={<AvisoMedico />}
        />

        <Route
          path="/preguntas-frecuentes"
          element={<PreguntasFrecuentes />}
        />

        <Route
          path="/faq"
          element={<PreguntasFrecuentes />}
        />

        <Route
          path="/reembolsos"
          element={<PoliticaReembolsos />}
        />

        <Route
          path="/contacto"
          element={<Contacto />}
        />

        {/* ==========================================
            PREMIUM
        ========================================== */}

        <Route
          path="/premium"
          element={
            <UsuarioRoute>
              <Premium />
            </UsuarioRoute>
          }
        />

        <Route
          path="/premium/resultado"
          element={
            <ProtectedRoute>
              <UsuarioRoute>
                <PremiumResultado />
              </UsuarioRoute>
            </ProtectedRoute>
          }
        />

        {/* ==========================================
            USUARIO
        ========================================== */}

        <Route
          path="/favoritos"
          element={
            <ProtectedRoute>
              <UsuarioRoute>
                <Favoritos />
              </UsuarioRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <UsuarioRoute>
                <Perfil />
              </UsuarioRoute>
            </ProtectedRoute>
          }
        />

        {/* ==========================================
            AUTENTICACIÓN
        ========================================== */}

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* ==========================================
            ADMIN
        ========================================== */}
        <Route
  path="/admin/sincronizacion"
  element={
    <AdminRoute>
      <AdminSincronizacion />
    </AdminRoute>
  }
/>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/plantas"
          element={
            <AdminRoute>
              <AdminPlantas />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/plantas/nueva"
          element={
            <AdminRoute>
              <AdminNuevaPlanta />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/plantas/editar/:id"
          element={
            <AdminRoute>
              <AdminEditarPlanta />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/revisiones"
          element={
            <AdminRoute>
              <AdminRevisiones />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/usuarios"
          element={
            <AdminRoute>
              <AdminUsuarios />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/investigadores"
          element={
            <AdminRoute>
              <AdminInvestigadores />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/centros"
          element={
            <AdminRoute>
              <AdminCentros />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/suscripciones"
          element={
            <AdminRoute>
              <AdminSuscripciones />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/perfil"
          element={
            <AdminRoute>
              <AdminPerfil />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/configuracion"
          element={
            <AdminRoute>
              <AdminConfiguracion />
            </AdminRoute>
          }
        />

        {/* ==========================================
            INVESTIGADOR
        ========================================== */}

        <Route
          path="/investigador"
          element={
            <InvestigadorRoute>
              <InvestigadorInicio />
            </InvestigadorRoute>
          }
        />

        <Route
          path="/investigador/revisiones"
          element={
            <InvestigadorRoute>
              <Revisiones />
            </InvestigadorRoute>
          }
        />

        <Route
          path="/investigador/historial"
          element={
            <InvestigadorRoute>
              <Historial />
            </InvestigadorRoute>
          }
        />

        <Route
          path="/investigador/perfil"
          element={
            <InvestigadorRoute>
              <PerfilInvestigador />
            </InvestigadorRoute>
          }
        />

        {/* ==========================================
            404
        ========================================== */}

        <Route
          path="*"
          element={<NotFound />}
        />
      </Routes>

      {!esPanel && <Footer />}
    </>
  );
}

/* ==========================================
   CARGA
========================================== */

function PantallaCarga() {
  return (
    <main
      style={{
        minHeight:
          "100vh",

        display:
          "grid",

        placeItems:
          "center",

        background:
          "linear-gradient(135deg, #103c2a, #1d5d41)",
      }}
    >
      <div
        style={{
          display:
            "grid",

          justifyItems:
            "center",

          gap:
            "16px",

          color:
            "#ffffff",
        }}
      >
        <Leaf size={44} />

        <LoaderCircle
          size={30}
          className="admin-spin"
        />

        <strong>
          Cargando Yolia...
        </strong>
      </div>
    </main>
  );
}

/* ==========================================
   ESTADO DEL SISTEMA
========================================== */

interface EstadoSistemaPageProps {
  tipo:
    | "mantenimiento"
    | "inactivo";

  nombre: string;
}

function EstadoSistemaPage({
  tipo,
  nombre,
}: EstadoSistemaPageProps) {
  const navigate =
    useNavigate();

  const mantenimiento =
    tipo ===
    "mantenimiento";

  return (
    <main
      style={{
        minHeight:
          "100vh",

        padding:
          "30px",

        display:
          "grid",

        placeItems:
          "center",

        position:
          "relative",

        overflow:
          "hidden",

        background:
          "linear-gradient(135deg, #103c2a 0%, #1d5d41 55%, #2d7654 100%)",
      }}
    >
      <div
        style={{
          position:
            "absolute",

          width:
            "500px",

          height:
            "500px",

          borderRadius:
            "50%",

          top:
            "-200px",

          right:
            "-150px",

          background:
            "rgba(223,240,157,.12)",

          filter:
            "blur(15px)",
        }}
      />

      <section
        style={{
          position:
            "relative",

          zIndex:
            2,

          width:
            "min(620px, 100%)",

          padding:
            "52px 42px",

          border:
            "1px solid rgba(255,255,255,.18)",

          borderRadius:
            "32px",

          background:
            "rgba(255,255,255,.96)",

          boxShadow:
            "0 30px 80px rgba(0,0,0,.22)",

          textAlign:
            "center",
        }}
      >
        <div
          style={{
            width:
              "76px",

            height:
              "76px",

            margin:
              "0 auto 22px",

            display:
              "grid",

            placeItems:
              "center",

            borderRadius:
              "24px",

            color:
              mantenimiento
                ? "#315f4e"
                : "#9b4a43",

            background:
              mantenimiento
                ? "#edf5ef"
                : "#fff0ee",
          }}
        >
          {mantenimiento ? (
            <Wrench size={34} />
          ) : (
            <AlertTriangle
              size={34}
            />
          )}
        </div>

        <span
          style={{
            display:
              "inline-block",

            marginBottom:
              "15px",

            padding:
              "7px 13px",

            borderRadius:
              "999px",

            color:
              "#315f4e",

            background:
              "#edf5ef",

            fontSize:
              "12px",

            fontWeight:
              800,
          }}
        >
          {nombre}
        </span>

        <h1
          style={{
            margin:
              "0 0 16px",

            color:
              "#173f30",

            fontSize:
              "clamp(2rem, 6vw, 3.5rem)",

            lineHeight:
              1.05,
          }}
        >
          {mantenimiento
            ? "Estamos realizando mejoras"
            : "Sistema temporalmente no disponible"}
        </h1>

        <p
          style={{
            maxWidth:
              "500px",

            margin:
              "0 auto",

            color:
              "#617066",

            fontSize:
              "17px",

            lineHeight:
              1.8,
          }}
        >
          {mantenimiento
            ? `${nombre} se encuentra temporalmente en mantenimiento. Estamos trabajando para mejorar tu experiencia.`
            : `${nombre} se encuentra temporalmente fuera de servicio. Intenta acceder nuevamente más tarde.`}
        </p>

        <div
          style={{
            marginTop:
              "28px",

            display:
              "flex",

            justifyContent:
              "center",

            gap:
              "10px",

            flexWrap:
              "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => {
              window.location.reload();
            }}
            style={{
              minHeight:
                "48px",

              padding:
                "0 22px",

              display:
                "inline-flex",

              alignItems:
                "center",

              justifyContent:
                "center",

              gap:
                "8px",

              border:
                "none",

              borderRadius:
                "14px",

              color:
                "#ffffff",

              background:
                "#2f6f4f",

              fontWeight:
                800,

              cursor:
                "pointer",

              boxShadow:
                "0 12px 24px rgba(47,111,79,.22)",
            }}
          >
            <RefreshCw
              size={17}
            />

            Intentar nuevamente
          </button>
        </div>

        <div
          style={{
            marginTop:
              "28px",

            paddingTop:
              "22px",

            borderTop:
              "1px solid #e3ebe5",
          }}
        >
          <p
            style={{
              margin:
                "0 0 12px",

              color:
                "#95a098",

              fontSize:
                "12px",
            }}
          >
            ¿Eres administrador?
          </p>

          <button
            type="button"
            onClick={() => {
              navigate("/login");
            }}
            style={{
              minHeight:
                "42px",

              padding:
                "0 17px",

              display:
                "inline-flex",

              alignItems:
                "center",

              justifyContent:
                "center",

              gap:
                "7px",

              border:
                "1px solid rgba(49,95,78,.16)",

              borderRadius:
                "12px",

              color:
                "#315f4e",

              background:
                "#edf5ef",

              fontFamily:
                "inherit",

              fontSize:
                "13px",

              fontWeight:
                800,

              cursor:
                "pointer",
            }}
          >
            <LogIn size={16} />

            Acceso administrativo
          </button>
        </div>
      </section>
    </main>
  );
}
