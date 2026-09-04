import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import Swal from "sweetalert2";

import {
  Bell,
  CheckCheck,
  FlaskConical,
  Leaf,
  LogOut,
  Menu,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import InvestigadorSidebar from "../components/investigador/InvestigadorSidebar";

import {
  cerrarSesion,
  obtenerToken,
} from "../utils/auth";

import "../styles/investigador-layout.css";

type InvestigadorLayoutProps = {
  children: ReactNode;
};

type PerfilTopbar = {
  nombre: string;
  correo: string;
  avatar: string | null;
};

type RespuestaPerfil = {
  perfil?: PerfilTopbar;
  mensaje?: string;
};

type Notificacion = {
  id_notificacion: number;
  titulo: string;
  mensaje: string;
  tipo:
    | "revision"
    | "planta"
    | "investigador"
    | "centro"
    | "sistema";
  prioridad:
    | "baja"
    | "normal"
    | "alta";
  url: string | null;
  leida: number | boolean;
  fecha_lectura: string | null;
  created_at: string;
};

type RespuestaNotificaciones = {
  noLeidas: number;
  notificaciones: Notificacion[];
  mensaje?: string;
};

const API_URL =
  import.meta.env.VITE_API_URL;

const INTERVALO_NOTIFICACIONES =
  15_000;

const obtenerTituloPagina = (
  pathname: string
): string => {
  if (
    pathname.includes(
      "/investigador/revisiones"
    )
  ) {
    return "Revisiones pendientes";
  }

  if (
    pathname.includes(
      "/investigador/historial"
    )
  ) {
    return "Historial de revisiones";
  }

  if (
    pathname.includes(
      "/investigador/perfil"
    )
  ) {
    return "Mi perfil";
  }

  return "Panel del investigador";
};

const obtenerUrlAvatar = (
  avatar: string | null
): string | null => {
  if (!avatar) {
    return null;
  }

  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }

  const rutaLimpia =
    avatar.startsWith("/")
      ? avatar
      : `/${avatar}`;

  return `${API_URL}${rutaLimpia}`;
};

const formatearTiempo = (
  fecha: string
): string => {
  const fechaNotificacion =
    new Date(fecha);

  if (
    Number.isNaN(
      fechaNotificacion.getTime()
    )
  ) {
    return "Fecha no disponible";
  }

  const diferencia =
    Date.now() -
    fechaNotificacion.getTime();

  const segundos = Math.floor(
    diferencia / 1000
  );

  const minutos = Math.floor(
    segundos / 60
  );

  const horas = Math.floor(
    minutos / 60
  );

  const dias = Math.floor(
    horas / 24
  );

  if (segundos < 60) {
    return "Hace unos segundos";
  }

  if (minutos < 60) {
    return `Hace ${minutos} ${
      minutos === 1
        ? "minuto"
        : "minutos"
    }`;
  }

  if (horas < 24) {
    return `Hace ${horas} ${
      horas === 1
        ? "hora"
        : "horas"
    }`;
  }

  if (dias < 7) {
    return `Hace ${dias} ${
      dias === 1
        ? "día"
        : "días"
    }`;
  }

  return new Intl.DateTimeFormat(
    "es-MX",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  ).format(fechaNotificacion);
};

const estaLeida = (
  notificacion: Notificacion
): boolean => {
  return (
    notificacion.leida === true ||
    Number(notificacion.leida) === 1
  );
};

export default function InvestigadorLayout({
  children,
}: InvestigadorLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const contenedorNotificacionesRef =
    useRef<HTMLDivElement>(null);

  const tituloPagina =
    obtenerTituloPagina(
      location.pathname
    );

  const [perfil, setPerfil] =
    useState<PerfilTopbar>({
      nombre: "Investigador",
      correo:
        "investigador@yolia.mx",
      avatar: null,
    });

  const [
    notificaciones,
    setNotificaciones,
  ] = useState<Notificacion[]>([]);

  const [
    noLeidas,
    setNoLeidas,
  ] = useState<number>(0);

  const [
    mostrarNotificaciones,
    setMostrarNotificaciones,
  ] = useState<boolean>(false);

  const [
    cargandoNotificaciones,
    setCargandoNotificaciones,
  ] = useState<boolean>(false);

  const cargarPerfilTopbar =
    useCallback(
      async (): Promise<void> => {
        try {
          const token =
            obtenerToken();

          if (
            !token ||
            !API_URL
          ) {
            return;
          }

          const respuesta =
            await fetch(
              `${API_URL}/api/investigador/perfil`,
              {
                method: "GET",
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },
              }
            );

          const data =
            (await respuesta.json()) as RespuestaPerfil;

          if (
            !respuesta.ok ||
            !data.perfil
          ) {
            return;
          }

          setPerfil({
            nombre:
              data.perfil.nombre ||
              "Investigador",

            correo:
              data.perfil.correo||
              "investigador@yolia.mx",

            avatar:
              data.perfil.avatar ||
              null,
          });
        } catch (error) {
          console.error(
            "Error al cargar perfil del topbar:",
            error
          );
        }
      },
      []
    );

  const cargarNotificaciones =
    useCallback(
      async (
        mostrarCarga = false
      ): Promise<void> => {
        try {
          const token =
            obtenerToken();

          if (
            !token ||
            !API_URL
          ) {
            return;
          }

          if (mostrarCarga) {
            setCargandoNotificaciones(
              true
            );
          }

          const respuesta =
            await fetch(
              `${API_URL}/api/notificaciones?limite=10`,
              {
                method: "GET",
                headers: {
                  Authorization:
                    `Bearer ${token}`,
                },
              }
            );

          const data =
            (await respuesta.json()) as RespuestaNotificaciones;

          if (!respuesta.ok) {
            throw new Error(
              data.mensaje ||
                "No se pudieron cargar las notificaciones"
            );
          }

          setNotificaciones(
            Array.isArray(
              data.notificaciones
            )
              ? data.notificaciones
              : []
          );

          setNoLeidas(
            Number(data.noLeidas) ||
              0
          );
        } catch (error) {
          console.error(
            "Error al cargar notificaciones:",
            error
          );
        } finally {
          if (mostrarCarga) {
            setCargandoNotificaciones(
              false
            );
          }
        }
      },
      []
    );

  useEffect(() => {
    void cargarPerfilTopbar();
  }, [
    cargarPerfilTopbar,
    location.pathname,
  ]);

  useEffect(() => {
    void cargarNotificaciones();

    const intervalo =
      window.setInterval(() => {
        void cargarNotificaciones();
      }, INTERVALO_NOTIFICACIONES);

    return () => {
      window.clearInterval(
        intervalo
      );
    };
  }, [cargarNotificaciones]);

  useEffect(() => {
    const cerrarAlHacerClickFuera = (
      evento: MouseEvent
    ): void => {
      if (
        contenedorNotificacionesRef
          .current &&
        !contenedorNotificacionesRef.current.contains(
          evento.target as Node
        )
      ) {
        setMostrarNotificaciones(
          false
        );
      }
    };

    document.addEventListener(
      "mousedown",
      cerrarAlHacerClickFuera
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        cerrarAlHacerClickFuera
      );
    };
  }, []);

  const avatarUrl =
    obtenerUrlAvatar(
      perfil.avatar
    );

  const marcarComoLeida =
    async (
      notificacion: Notificacion
    ): Promise<void> => {
      if (
        estaLeida(notificacion)
      ) {
        return;
      }

      try {
        const token =
          obtenerToken();

        if (!token) {
          return;
        }

        const respuesta =
          await fetch(
            `${API_URL}/api/notificaciones/${notificacion.id_notificacion}/leida`,
            {
              method: "PUT",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!respuesta.ok) {
          return;
        }

        setNotificaciones(
          (anteriores) =>
            anteriores.map(
              (item) =>
                item.id_notificacion ===
                notificacion.id_notificacion
                  ? {
                      ...item,
                      leida: 1,
                      fecha_lectura:
                        new Date().toISOString(),
                    }
                  : item
            )
        );

        setNoLeidas(
          (cantidad) =>
            Math.max(
              cantidad - 1,
              0
            )
        );
      } catch (error) {
        console.error(
          "Error al marcar notificación:",
          error
        );
      }
    };

  const abrirNotificacion =
    async (
      notificacion: Notificacion
    ): Promise<void> => {
      await marcarComoLeida(
        notificacion
      );

      setMostrarNotificaciones(
        false
      );

      if (notificacion.url) {
        navigate(
          notificacion.url
        );
      }
    };

  const marcarTodasComoLeidas =
    async (): Promise<void> => {
      try {
        const token =
          obtenerToken();

        if (!token) {
          return;
        }

        const respuesta =
          await fetch(
            `${API_URL}/api/notificaciones/leer-todas`,
            {
              method: "PUT",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!respuesta.ok) {
          return;
        }

        setNotificaciones(
          (anteriores) =>
            anteriores.map(
              (notificacion) => ({
                ...notificacion,
                leida: 1,
                fecha_lectura:
                  notificacion.fecha_lectura ||
                  new Date().toISOString(),
              })
            )
        );

        setNoLeidas(0);
      } catch (error) {
        console.error(
          "Error al marcar todas como leídas:",
          error
        );
      }
    };

  const eliminarNotificacion =
    async (
      evento:
        ReactMouseEvent<HTMLButtonElement>,
      idNotificacion: number
    ): Promise<void> => {
      evento.stopPropagation();

      try {
        const token =
          obtenerToken();

        if (!token) {
          return;
        }

        const notificacion =
          notificaciones.find(
            (item) =>
              item.id_notificacion ===
              idNotificacion
          );

        const respuesta =
          await fetch(
            `${API_URL}/api/notificaciones/${idNotificacion}`,
            {
              method: "DELETE",
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!respuesta.ok) {
          return;
        }

        setNotificaciones(
          (anteriores) =>
            anteriores.filter(
              (item) =>
                item.id_notificacion !==
                idNotificacion
            )
        );

        if (
          notificacion &&
          !estaLeida(notificacion)
        ) {
          setNoLeidas(
            (cantidad) =>
              Math.max(
                cantidad - 1,
                0
              )
          );
        }
      } catch (error) {
        console.error(
          "Error al eliminar notificación:",
          error
        );
      }
    };

  const cerrarSesionInvestigador =
    async (): Promise<void> => {
      const resultado =
        await Swal.fire({
          title:
            "¿Cerrar sesión?",

          text:
            "Tendrás que iniciar sesión nuevamente para entrar al panel.",

          icon: "question",

          showCancelButton: true,

          confirmButtonText:
            "Cerrar sesión",

          cancelButtonText:
            "Cancelar",

          confirmButtonColor:
            "#b6534c",

          cancelButtonColor:
            "#76827b",

          reverseButtons: true,

          customClass: {
            popup:
              "invest-layout-swal-popup",
          },
        });

      if (
        !resultado.isConfirmed
      ) {
        return;
      }

      cerrarSesion();

      navigate("/login", {
        replace: true,
      });
    };

  const abrirMenuMovil =
    (): void => {
      document
        .querySelector(
          ".invest-layout-sidebar"
        )
        ?.classList.toggle(
          "open"
        );
    };

  return (
    <div className="invest-layout">
      <InvestigadorSidebar />

      <div className="invest-layout-main">
        <header className="invest-layout-topbar">
          <div className="invest-layout-topbar-left">
            <button
              type="button"
              className="invest-layout-menu-button"
              aria-label="Abrir menú"
              onClick={abrirMenuMovil}
            >
              <Menu size={21} />
            </button>

            <div>
              <span>
                Área de validación
                científica
              </span>

              <h2>
                {tituloPagina}
              </h2>
            </div>
          </div>

          <div className="invest-layout-user-section">
            <div
              className="invest-notification-wrapper"
              ref={
                contenedorNotificacionesRef
              }
            >
              <button
                type="button"
                className={`invest-layout-notification-button ${
                  noLeidas > 0
                    ? "has-notifications"
                    : ""
                }`}
                aria-label="Notificaciones"
                aria-expanded={
                  mostrarNotificaciones
                }
                onClick={() => {
                  setMostrarNotificaciones(
                    (estado) =>
                      !estado
                  );

                  if (
                    !mostrarNotificaciones
                  ) {
                    void cargarNotificaciones(
                      true
                    );
                  }
                }}
              >
                <Bell size={19} />

                {noLeidas > 0 && (
                  <span className="invest-notification-count">
                    {noLeidas > 99
                      ? "99+"
                      : noLeidas}
                  </span>
                )}
              </button>

              {mostrarNotificaciones && (
                <div className="invest-notification-dropdown">
                  <div className="invest-notification-header">
                    <div>
                      <strong>
                        Notificaciones
                      </strong>

                      <span>
                        {noLeidas === 0
                          ? "No tienes notificaciones nuevas"
                          : `${noLeidas} sin leer`}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label="Cerrar notificaciones"
                      onClick={() =>
                        setMostrarNotificaciones(
                          false
                        )
                      }
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {noLeidas > 0 && (
                    <button
                      type="button"
                      className="invest-notification-read-all"
                      onClick={() => {
                        void marcarTodasComoLeidas();
                      }}
                    >
                      <CheckCheck
                        size={16}
                      />

                      Marcar todas como leídas
                    </button>
                  )}

                  <div className="invest-notification-list">
                    {cargandoNotificaciones ? (
                      <div className="invest-notification-empty">
                        <Bell
                          size={28}
                        />

                        <p>
                          Cargando
                          notificaciones...
                        </p>
                      </div>
                    ) : notificaciones.length ===
                      0 ? (
                      <div className="invest-notification-empty">
                        <Bell
                          size={30}
                        />

                        <strong>
                          Todo está al día
                        </strong>

                        <p>
                          Las nuevas
                          notificaciones
                          aparecerán aquí.
                        </p>
                      </div>
                    ) : (
                      notificaciones.map(
                        (
                          notificacion
                        ) => (
                          <article
                            key={
                              notificacion.id_notificacion
                            }
                            className={`invest-notification-item ${
                              estaLeida(
                                notificacion
                              )
                                ? "read"
                                : "unread"
                            } prioridad-${
                              notificacion.prioridad
                            }`}
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                              void abrirNotificacion(
                                notificacion
                              );
                            }}
                            onKeyDown={(
                              evento
                            ) => {
                              if (
                                evento.key ===
                                  "Enter" ||
                                evento.key ===
                                  " "
                              ) {
                                evento.preventDefault();

                                void abrirNotificacion(
                                  notificacion
                                );
                              }
                            }}
                          >
                            <div className="invest-notification-icon">
                              <Leaf
                                size={18}
                              />
                            </div>

                            <div className="invest-notification-content">
                              <div className="invest-notification-title-row">
                                <strong>
                                  {
                                    notificacion.titulo
                                  }
                                </strong>

                                {!estaLeida(
                                  notificacion
                                ) && (
                                  <span className="invest-notification-unread-dot" />
                                )}
                              </div>

                              <p>
                                {
                                  notificacion.mensaje
                                }
                              </p>

                              <small>
                                {formatearTiempo(
                                  notificacion.created_at
                                )}
                              </small>
                            </div>

                            <button
                              type="button"
                              className="invest-notification-delete"
                              aria-label="Eliminar notificación"
                              onClick={(
                                evento
                              ) => {
                                void eliminarNotificacion(
                                  evento,
                                  notificacion.id_notificacion
                                );
                              }}
                            >
                              <Trash2
                                size={15}
                              />
                            </button>
                          </article>
                        )
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="invest-layout-user">
              <div className="invest-layout-avatar">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`Foto de ${perfil.nombre}`}
                  />
                ) : (
                  <UserRound
                    size={20}
                  />
                )}
              </div>

              <div className="invest-layout-user-data">
                <strong>
                  {perfil.nombre}
                </strong>

                <span>
                  <FlaskConical
                    size={12}
                  />

                  Investigador
                </span>

                <small>
                  {perfil.email}
                </small>
              </div>
            </div>

            <button
              type="button"
              className="invest-layout-logout"
              onClick={() => {
                void cerrarSesionInvestigador();
              }}
            >
              <LogOut size={17} />

              <span>
                Cerrar sesión
              </span>
            </button>
          </div>
        </header>

        <div className="invest-layout-content">
          {children}
        </div>
      </div>
    </div>
  );
}