import {
  useEffect,
  useRef,
} from "react";

import {
  obtenerUsuarioSesion,
} from "../utils/auth";

import "../styles/ads.css";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdBannerProps = {
  slot?: string;
  formato?: "auto" | "rectangle";
  className?: string;
};

export default function AdBanner({
  slot,
  formato = "auto",
  className = "",
}: AdBannerProps) {
  const usuario =
    obtenerUsuarioSesion();

  const anuncioCargado =
    useRef(false);

  const esPremium =
    Number(
      usuario?.es_premium
    ) === 1 ||
    usuario?.es_premium === true;

  const publisherId =
    import.meta.env
      .VITE_ADSENSE_CLIENT
      ?.trim();

  const slotId =
    slot ||
    import.meta.env
      .VITE_ADSENSE_SLOT
      ?.trim();

  const adsenseConfigurado =
    Boolean(
      publisherId &&
      slotId
    );

  useEffect(() => {
    if (
      esPremium ||
      !adsenseConfigurado ||
      anuncioCargado.current
    ) {
      return;
    }

    try {
      window.adsbygoogle =
        window.adsbygoogle || [];

      window.adsbygoogle.push({});

      anuncioCargado.current =
        true;
    } catch (error) {
      console.warn(
        "No se pudo cargar el anuncio:",
        error
      );
    }
  }, [
    esPremium,
    adsenseConfigurado,
  ]);

  if (esPremium) {
    return null;
  }

  if (!adsenseConfigurado) {
    return (
      <aside
        className={`yolia-ad-demo ${className}`}
        aria-label="Espacio publicitario"
      >
        <span>
          Publicidad
        </span>

        <strong>
          Espacio publicitario de Yolia
        </strong>

        <small>
          Los usuarios Premium disfrutan
          una experiencia sin anuncios.
        </small>
      </aside>
    );
  }

  return (
    <aside
      className={`yolia-ad-container ${className}`}
      aria-label="Publicidad"
    >
      <span className="yolia-ad-label">
        Publicidad
      </span>

      <ins
        className="adsbygoogle"
        style={{
          display: "block",
        }}
        data-ad-client={
          publisherId
        }
        data-ad-slot={
          slotId
        }
        data-ad-format={
          formato
        }
        data-full-width-responsive="true"
      />
    </aside>
  );
}