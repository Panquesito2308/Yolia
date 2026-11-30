import { QRCodeSVG } from "qrcode.react";

import {
  Download,
  Smartphone,
  Camera,
  Leaf,
  Heart,
  ShieldCheck,
} from "lucide-react";

import "../styles/descargar.css";

const APK_URL =
  "https://github.com/Panquesito2308/Yolia-Downloads/releases/download/v1.0.0/Yolia-1.0.0.apk";

const WEB_URL = "https://yolia.net/descargar";

export default function Descargar() {
  return (
    <main className="descarga-page">

      <section className="descarga-hero">

        <div className="descarga-contenido">

          <span className="descarga-etiqueta">
            <Leaf size={16} />
            Yolia Mobile
          </span>

          <h1>
            La naturaleza en tus manos
          </h1>

          <p>
            Descubre, identifica y aprende sobre las
            plantas medicinales desde tu dispositivo móvil.
            Lleva contigo la sabiduría de la naturaleza.
          </p>

          <a
            href={APK_URL}
            className="descarga-boton"
          >
            <Download size={22} />
            Descargar para Android
          </a>

          <div className="descarga-version">
            Versión 1.0.0 · Android 7.0 o superior
          </div>

          <div className="descarga-seguridad">
            <ShieldCheck size={18} />
            Distribución oficial de Yolia
          </div>

        </div>

        <div className="descarga-qr-card">

          <Smartphone size={32} />

          <h2>Escanea y descarga</h2>

          <p>
            Abre la cámara de tu teléfono y escanea
            el siguiente código.
          </p>

          <div className="descarga-qr">
            <QRCodeSVG
              value={WEB_URL}
              size={200}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#183326"
              marginSize={4}
            />
          </div>

          <span>Disponible para Android</span>

        </div>

      </section>

      <section className="descarga-funciones">

        <h2>Descubre todo lo que puedes hacer</h2>

        <div className="descarga-grid">

          <article>
            <Camera size={32} />
            <h3>Identifica plantas</h3>
            <p>
              Utiliza la cámara y la inteligencia
              artificial para identificar plantas.
            </p>
          </article>

          <article>
            <Leaf size={32} />
            <h3>Explora el catálogo</h3>
            <p>
              Consulta información sobre plantas
              medicinales y sus usos tradicionales.
            </p>
          </article>

          <article>
            <Heart size={32} />
            <h3>Guarda tus favoritas</h3>
            <p>
              Conserva tus plantas favoritas para
              consultarlas cuando quieras.
            </p>
          </article>

        </div>

      </section>

      <section className="descarga-instalacion">

        <h2>¿Cómo instalar Yolia?</h2>

        <ol>
          <li>Descarga el archivo APK.</li>
          <li>Abre el archivo desde tu teléfono Android.</li>
          <li>
            Si Android lo solicita, autoriza la instalación
            desde el navegador.
          </li>
          <li>Presiona Instalar y abre Yolia.</li>
        </ol>

      </section>

    </main>
  );
}