import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

type TipoConsulta =
  | "soporte"
  | "cuenta"
  | "privacidad"
  | "pago"
  | "contenido"
  | "otro";

const ASUNTOS: Record<TipoConsulta, string> = {
  soporte: "Soporte técnico de YOLIA",
  cuenta: "Ayuda con mi cuenta de YOLIA",
  privacidad: "Solicitud de privacidad de YOLIA",
  pago: "Aclaración de pago o suscripción de YOLIA",
  contenido: "Reporte de información de una planta",
  otro: "Consulta general sobre YOLIA",
};

export default function Contacto() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [tipoConsulta, setTipoConsulta] =
    useState<TipoConsulta>("soporte");
  const [mensaje, setMensaje] = useState("");
  const [copiado, setCopiado] = useState(false);

  const asunto = useMemo(
    () => ASUNTOS[tipoConsulta],
    [tipoConsulta],
  );

  const enlaceCorreo = useMemo(() => {
    const cuerpo = [
      "Hola, equipo de YOLIA:",
      "",
      `Nombre: ${nombre || "No proporcionado"}`,
      `Correo: ${correo || "No proporcionado"}`,
      `Tipo de consulta: ${asunto}`,
      "",
      "Mensaje:",
      mensaje || "Escribe aquí los detalles de tu consulta.",
      "",
      "Gracias.",
    ].join("\n");

    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      asunto,
    )}&body=${encodeURIComponent(cuerpo)}`;
  }, [asunto, correo, mensaje, nombre]);

  const enviarConsulta = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nombre.trim() || !correo.trim() || !mensaje.trim()) {
      return;
    }

    window.location.href = enlaceCorreo;
  };

  const copiarCorreo = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiado(true);

      window.setTimeout(() => {
        setCopiado(false);
      }, 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Ayuda y atención</span>

          <h1>Contacto y Soporte</h1>

          <p>
            Comunícate con el equipo de YOLIA para resolver dudas sobre tu
            cuenta, privacidad, pagos, contenido o funcionamiento de la
            plataforma.
          </p>

          <span className="legal-date">
            Correo oficial: {CONTACT_EMAIL}
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Ayuda rápida</h2>

          <nav aria-label="Secciones de contacto y soporte">
            <a href="#canales">1. Canales de contacto</a>
            <a href="#formulario">2. Enviar una consulta</a>
            <a href="#soporte">3. Soporte técnico</a>
            <a href="#cuenta">4. Cuenta y acceso</a>
            <a href="#privacidad">5. Privacidad</a>
            <a href="#pagos">6. Pagos y suscripciones</a>
            <a href="#contenido">7. Reportar contenido</a>
            <a href="#emergencias">8. Emergencias médicas</a>
            <a href="#seguridad">9. Información que no debes enviar</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              Utiliza esta sección para comunicarte con{" "}
              <strong>YOLIA</strong>. Describe claramente tu problema e
              incluye únicamente la información necesaria para que podamos
              revisar tu caso.
            </p>

            <p>
              YOLIA no solicita contraseñas, códigos de autenticación, CVV,
              NIP bancarios ni números completos de tarjetas.
            </p>
          </section>

          <section id="canales">
            <h2>1. Canal oficial de contacto</h2>

            <p>
              Actualmente, el canal oficial de atención de YOLIA es el correo
              electrónico:
            </p>

            <div className="legal-contact-card">
              <span aria-hidden="true">✉️</span>

              <div>
                <strong>Correo electrónico</strong>

                <a href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </div>

              <button
                type="button"
                className="contact-copy-button"
                onClick={copiarCorreo}
              >
                {copiado ? "Correo copiado" : "Copiar correo"}
              </button>
            </div>

            <p>
              Las respuestas se enviarán al correo utilizado durante la
              consulta. Revisa también las carpetas de spam o correo no
              deseado.
            </p>
          </section>

          <section id="formulario">
            <h2>2. Enviar una consulta</h2>

            <p>
              Completa los datos siguientes. Al presionar el botón se abrirá
              tu aplicación de correo con el mensaje preparado.
            </p>

            <div className="legal-warning">
              Este formulario no envía información directamente a un servidor.
              Abre tu aplicación de correo para que puedas revisar y enviar el
              mensaje.
            </div>

            <form className="contact-form" onSubmit={enviarConsulta}>
              <div className="contact-form-grid">
                <div className="contact-field">
                  <label htmlFor="contacto-nombre">
                    Nombre
                  </label>

                  <input
                    id="contacto-nombre"
                    type="text"
                    value={nombre}
                    onChange={(event) => setNombre(event.target.value)}
                    placeholder="Escribe tu nombre"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="contact-field">
                  <label htmlFor="contacto-correo">
                    Correo electrónico
                  </label>

                  <input
                    id="contacto-correo"
                    type="email"
                    value={correo}
                    onChange={(event) => setCorreo(event.target.value)}
                    placeholder="nombre@correo.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="contact-field">
                <label htmlFor="contacto-tipo">
                  Tipo de consulta
                </label>

                <select
                  id="contacto-tipo"
                  value={tipoConsulta}
                  onChange={(event) =>
                    setTipoConsulta(
                      event.target.value as TipoConsulta,
                    )
                  }
                >
                  <option value="soporte">Soporte técnico</option>
                  <option value="cuenta">Cuenta y acceso</option>
                  <option value="privacidad">
                    Privacidad y datos personales
                  </option>
                  <option value="pago">
                    Pagos, Premium o reembolsos
                  </option>
                  <option value="contenido">
                    Reportar información de una planta
                  </option>
                  <option value="otro">Otra consulta</option>
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="contacto-mensaje">
                  Describe tu consulta
                </label>

                <textarea
                  id="contacto-mensaje"
                  value={mensaje}
                  onChange={(event) => setMensaje(event.target.value)}
                  placeholder="Explica qué ocurrió, qué estabas haciendo y qué resultado esperabas."
                  rows={8}
                  minLength={10}
                  required
                />
              </div>

              <div className="contact-form-actions">
                <button
                  type="submit"
                  className="legal-primary-button contact-submit-button"
                >
                  Abrir correo
                </button>

                <a
                  className="legal-secondary-button"
                  href={`mailto:${CONTACT_EMAIL}`}
                >
                  Escribir directamente
                </a>
              </div>
            </form>
          </section>

          <section id="soporte">
            <h2>3. Soporte técnico</h2>

            <p>
              Para reportar un error de funcionamiento, incluye:
            </p>

            <ul>
              <li>Sección donde ocurrió el problema.</li>
              <li>Acción que estabas realizando.</li>
              <li>Mensaje de error mostrado.</li>
              <li>Dispositivo utilizado.</li>
              <li>Navegador o sistema operativo.</li>
              <li>Fecha aproximada del problema.</li>
              <li>Captura de pantalla, cuando sea necesaria.</li>
            </ul>

            <p>
              Antes de enviar el reporte, puedes intentar actualizar la
              página, revisar tu conexión a Internet y volver a iniciar
              sesión.
            </p>
          </section>

          <section id="cuenta">
            <h2>4. Cuenta, contraseña y acceso</h2>

            <p>
              Podemos ayudarte con problemas relacionados con:
            </p>

            <ul>
              <li>Inicio de sesión.</li>
              <li>Recuperación de contraseña.</li>
              <li>Correo asociado a la cuenta.</li>
              <li>Acceso con Google.</li>
              <li>Actividad desconocida.</li>
              <li>Actualización del perfil.</li>
              <li>Eliminación de la cuenta.</li>
            </ul>

            <div className="legal-warning">
              No envíes tu contraseña. El equipo de YOLIA no necesita
              conocerla para revisar tu cuenta.
            </div>

            <p>
              Para recuperar una contraseña, utiliza primero la opción{" "}
              <Link to="/forgot-password">
                “Olvidé mi contraseña”
              </Link>.
            </p>
          </section>

          <section id="privacidad">
            <h2>5. Privacidad y datos personales</h2>

            <p>
              Puedes comunicarte para solicitar:
            </p>

            <ul>
              <li>Acceso a tus datos personales.</li>
              <li>Corrección de información.</li>
              <li>Eliminación de la cuenta.</li>
              <li>Oposición a determinados tratamientos.</li>
              <li>Revocación de consentimiento.</li>
              <li>Información sobre fotografías de perfil.</li>
              <li>Información sobre fotografías de plantas.</li>
            </ul>

            <p>
              Para proteger tu cuenta, YOLIA podrá solicitar información
              razonable para verificar que eres la persona titular.
            </p>

            <Link to="/privacidad">
              Consultar Aviso de Privacidad
            </Link>
          </section>

          <section id="pagos">
            <h2>6. Pagos, suscripciones y reembolsos</h2>

            <div className="legal-highlight">
              <strong>
                Los pagos de YOLIA son procesados mediante Stripe.
              </strong>
            </div>

            <p>
              Para aclarar un cargo o suscripción, incluye:
            </p>

            <ul>
              <li>Correo asociado a la cuenta.</li>
              <li>Fecha aproximada del cargo.</li>
              <li>Importe y moneda.</li>
              <li>Identificador del pago, cuando esté disponible.</li>
              <li>Descripción del problema.</li>
              <li>Captura del movimiento con datos sensibles ocultos.</li>
            </ul>

            <p>
              YOLIA no necesita el número completo de tu tarjeta, CVV, NIP ni
              contraseña bancaria.
            </p>

            <div className="legal-actions">
              <Link
                to="/reembolsos"
                className="legal-secondary-button"
              >
                Política de reembolsos
              </Link>

              <Link
                to="/premium"
                className="legal-secondary-button"
              >
                Información de Premium
              </Link>
            </div>
          </section>

          <section id="contenido">
            <h2>7. Reportar información de una planta</h2>

            <p>
              Si detectas información incorrecta, incompleta o posiblemente
              peligrosa, incluye:
            </p>

            <ul>
              <li>Nombre común y científico de la planta.</li>
              <li>Enlace o sección donde aparece.</li>
              <li>Descripción del posible error.</li>
              <li>Fuente confiable que respalde la corrección.</li>
              <li>Captura de pantalla, cuando sea útil.</li>
            </ul>

            <p>
              Los reportes deberán pasar por un proceso de revisión antes de
              modificar la información publicada.
            </p>

            <p>
              El envío de un reporte no garantiza que el contenido sea
              eliminado o modificado inmediatamente.
            </p>
          </section>

          <section id="emergencias">
            <h2>8. Emergencias y consultas médicas</h2>

            <div className="legal-warning">
              <strong>
                El correo de YOLIA no es un servicio médico ni un canal de
                emergencias.
              </strong>
            </div>

            <p>
              No utilices el formulario para solicitar:
            </p>

            <ul>
              <li>Diagnósticos médicos.</li>
              <li>Recetas o tratamientos.</li>
              <li>Dosis de plantas medicinales.</li>
              <li>Atención de intoxicaciones.</li>
              <li>Atención de reacciones alérgicas.</li>
              <li>Orientación para suspender medicamentos.</li>
            </ul>

            <p>
              Ante una emergencia, intoxicación o reacción grave, busca
              atención profesional inmediata.
            </p>

            <Link to="/aviso-medico">
              Consultar Aviso Médico
            </Link>
          </section>

          <section id="seguridad">
            <h2>9. Información que nunca debes enviar</h2>

            <p>
              Por tu seguridad, no incluyas en correos, formularios o
              capturas:
            </p>

            <ul>
              <li>Contraseñas.</li>
              <li>Códigos de autenticación.</li>
              <li>Códigos enviados por SMS.</li>
              <li>Número completo de tarjetas.</li>
              <li>CVV o CVC.</li>
              <li>NIP bancario.</li>
              <li>Contraseñas de banca electrónica.</li>
              <li>Documentos oficiales completos.</li>
              <li>Información médica innecesaria.</li>
            </ul>

            <p>
              Si una captura contiene datos sensibles, ocúltalos antes de
              enviarla.
            </p>
          </section>

          <section className="legal-final-note">
            <h2>Estamos para ayudarte</h2>

            <p>
              Describe el problema de forma clara y proporciona únicamente
              los datos necesarios. El equipo revisará tu consulta mediante
              el correo oficial de YOLIA.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link
              to="/preguntas-frecuentes"
              className="legal-secondary-button"
            >
              Preguntas frecuentes
            </Link>

            <Link
              to="/privacidad"
              className="legal-secondary-button"
            >
              Aviso de privacidad
            </Link>

            <Link
              to="/terminos"
              className="legal-secondary-button"
            >
              Términos y condiciones
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
