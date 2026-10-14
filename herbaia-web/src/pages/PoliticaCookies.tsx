import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

export default function PoliticaCookies() {
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Privacidad y navegación</span>

          <h1>Política de Cookies</h1>

          <p>
            Conoce qué cookies y tecnologías de almacenamiento puede utilizar
            YOLIA, para qué sirven y cómo puedes administrarlas.
          </p>

          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Contenido</h2>

          <nav aria-label="Contenido de la política de cookies">
            <a href="#introduccion">1. Introducción</a>
            <a href="#que-son">2. ¿Qué son las cookies?</a>
            <a href="#tecnologias">3. Tecnologías utilizadas</a>
            <a href="#tipos">4. Tipos de cookies</a>
            <a href="#esenciales">5. Cookies esenciales</a>
            <a href="#preferencias">6. Preferencias</a>
            <a href="#seguridad">7. Seguridad y autenticación</a>
            <a href="#terceros">8. Servicios de terceros</a>
            <a href="#google">9. Google</a>
            <a href="#stripe">10. Stripe</a>
            <a href="#analitica">11. Analítica y publicidad</a>
            <a href="#duracion">12. Duración</a>
            <a href="#administrar">13. Cómo administrarlas</a>
            <a href="#consecuencias">14. Desactivación</a>
            <a href="#cambios">15. Modificaciones</a>
            <a href="#contacto">16. Contacto</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section id="introduccion" className="legal-introduction">
            <p>
              Esta Política de Cookies explica cómo <strong>YOLIA</strong>{" "}
              puede utilizar cookies, almacenamiento local y tecnologías
              similares durante el uso de su sitio web y servicios
              relacionados.
            </p>

            <p>
              Estas tecnologías permiten mantener funciones básicas, recordar
              ciertas preferencias, proteger las cuentas y mejorar la
              experiencia de navegación.
            </p>
          </section>

          <section id="que-son">
            <h2>1. ¿Qué son las cookies?</h2>

            <p>
              Las cookies son pequeños archivos o fragmentos de información que
              un sitio web puede guardar en el navegador o dispositivo del
              usuario.
            </p>

            <p>Pueden utilizarse para:</p>

            <ul>
              <li>Reconocer una sesión.</li>
              <li>Recordar preferencias.</li>
              <li>Mantener funciones de seguridad.</li>
              <li>Facilitar el inicio de sesión.</li>
              <li>Conocer el funcionamiento general del sitio.</li>
            </ul>

            <p>
              Las cookies no necesariamente identifican directamente a una
              persona. Sin embargo, algunos identificadores pueden relacionarse
              con una cuenta, dispositivo o sesión.
            </p>
          </section>

          <section id="tecnologias">
            <h2>2. Cookies y tecnologías similares</h2>

            <p>
              Además de cookies tradicionales, YOLIA puede utilizar tecnologías
              de almacenamiento disponibles en el navegador.
            </p>

            <h3>Almacenamiento local</h3>

            <p>
              El almacenamiento local o <em>localStorage</em> permite conservar
              determinada información en el navegador incluso después de cerrar
              la página.
            </p>

            <h3>Almacenamiento de sesión</h3>

            <p>
              El <em>sessionStorage</em> conserva información temporal mientras
              la pestaña o sesión del navegador permanece abierta.
            </p>

            <h3>Tokens de autenticación</h3>

            <p>
              YOLIA puede utilizar identificadores o tokens para comprobar que
              un usuario ha iniciado sesión y permitirle acceder a las funciones
              de su cuenta.
            </p>

            <div className="legal-highlight">
              <strong>
                YOLIA no utiliza estas tecnologías para acceder a fotografías,
                documentos o archivos personales almacenados en el dispositivo.
              </strong>
            </div>
          </section>

          <section id="tipos">
            <h2>3. Tipos de cookies según su origen</h2>

            <h3>Cookies propias</h3>

            <p>
              Son establecidas directamente por YOLIA o por la infraestructura
              utilizada para prestar sus servicios.
            </p>

            <h3>Cookies de terceros</h3>

            <p>
              Pueden ser establecidas por proveedores externos cuando el
              usuario interactúa con servicios integrados, como Google o
              Stripe.
            </p>

            <p>
              Las cookies de terceros son administradas conforme a las
              políticas y configuraciones de sus respectivos proveedores.
            </p>
          </section>

          <section id="esenciales">
            <h2>4. Cookies y tecnologías estrictamente necesarias</h2>

            <p>
              Estas tecnologías permiten que las funciones básicas de YOLIA
              operen correctamente.
            </p>

            <p>Pueden utilizarse para:</p>

            <ul>
              <li>Mantener activa una sesión.</li>
              <li>Verificar si el usuario está autenticado.</li>
              <li>Proteger formularios y solicitudes.</li>
              <li>Detectar actividades sospechosas.</li>
              <li>Evitar accesos no autorizados.</li>
              <li>Recordar temporalmente acciones realizadas.</li>
              <li>Conservar el funcionamiento del carrito o proceso de pago.</li>
            </ul>

            <p>
              Desactivar estas tecnologías puede impedir el acceso al perfil,
              favoritos, suscripciones u otras funciones que requieren una
              sesión válida.
            </p>
          </section>

          <section id="preferencias">
            <h2>5. Cookies y almacenamiento de preferencias</h2>

            <p>
              YOLIA puede guardar preferencias elegidas por el usuario para no
              solicitar la misma configuración en cada visita.
            </p>

            <p>Estas preferencias pueden incluir:</p>

            <ul>
              <li>Idioma seleccionado.</li>
              <li>Configuración de visualización.</li>
              <li>Preferencias de accesibilidad.</li>
              <li>Aceptación o rechazo de cookies opcionales.</li>
              <li>Filtros utilizados en el catálogo.</li>
              <li>Estado temporal de ciertos formularios.</li>
            </ul>

            <p>
              Estas tecnologías se utilizan para personalizar la experiencia,
              no para acceder a información ajena a YOLIA.
            </p>
          </section>

          <section id="seguridad">
            <h2>6. Autenticación y seguridad</h2>

            <p>
              YOLIA puede almacenar un token o identificador de sesión para
              reconocer que el usuario inició sesión correctamente.
            </p>

            <p>Este mecanismo puede utilizarse para:</p>

            <ul>
              <li>Permitir el acceso al perfil.</li>
              <li>Consultar favoritos.</li>
              <li>Verificar el rol de la cuenta.</li>
              <li>Acceder a funciones Premium.</li>
              <li>Impedir accesos a rutas protegidas.</li>
              <li>Reducir intentos de fraude o suplantación.</li>
            </ul>

            <div className="legal-warning">
              <strong>Importante:</strong> si utilizas un dispositivo público o
              compartido, cierra la sesión al terminar y evita guardar tus
              credenciales en el navegador.
            </div>
          </section>

          <section id="terceros">
            <h2>7. Tecnologías administradas por terceros</h2>

            <p>
              Algunas funciones de YOLIA dependen de servicios proporcionados
              por terceros.
            </p>

            <p>
              Estos proveedores pueden utilizar cookies o tecnologías similares
              para ofrecer sus funciones, verificar seguridad, prevenir fraude
              o completar una operación.
            </p>

            <p>
              YOLIA no controla directamente todas las cookies establecidas por
              proveedores externos. Su utilización está sujeta a las políticas
              de cada proveedor.
            </p>
          </section>

          <section id="google">
            <h2>8. Inicio de sesión mediante Google</h2>

            <p>
              Cuando el usuario selecciona la opción de registrarse o iniciar
              sesión con Google, dicho proveedor puede utilizar cookies y
              tecnologías similares para:
            </p>

            <ul>
              <li>Comprobar la identidad del usuario.</li>
              <li>Mantener la seguridad del proceso.</li>
              <li>Prevenir spam, fraude y abuso.</li>
              <li>Recordar la cuenta seleccionada.</li>
              <li>Completar la autenticación.</li>
            </ul>

            <p>
              YOLIA recibe únicamente la información autorizada durante el
              inicio de sesión, como el nombre, correo electrónico, imagen de
              perfil e identificador de autenticación.
            </p>

            <p>
              YOLIA no recibe ni almacena la contraseña de la cuenta de Google.
            </p>
          </section>

          <section id="stripe">
            <h2>9. Pagos procesados mediante Stripe</h2>

            <div className="legal-highlight">
              <strong>
                Los pagos y suscripciones de YOLIA son procesados directamente
                mediante Stripe.
              </strong>
            </div>

            <p>
              Durante el proceso de contratación, Stripe puede utilizar cookies
              y tecnologías similares para:
            </p>

            <ul>
              <li>Procesar el pago.</li>
              <li>Prevenir operaciones fraudulentas.</li>
              <li>Proteger los datos financieros.</li>
              <li>Recordar información permitida durante el proceso.</li>
              <li>Confirmar el estado de la transacción.</li>
              <li>Administrar suscripciones y renovaciones.</li>
            </ul>

            <p>
              YOLIA no utiliza cookies para almacenar el número completo de la
              tarjeta, el CVV, el NIP bancario ni las credenciales financieras
              del usuario.
            </p>

            <p>
              La información financiera introducida en el formulario de pago es
              procesada mediante la infraestructura de Stripe y está sujeta a
              sus propias políticas.
            </p>
          </section>

          <section id="analitica">
            <h2>10. Cookies de analítica y publicidad</h2>

            <p>
              Actualmente, YOLIA no declara el uso de cookies publicitarias ni
              de herramientas de seguimiento para crear perfiles comerciales
              del usuario.
            </p>

            <p>
              Si posteriormente se integran servicios como analítica de tráfico,
              medición de rendimiento o publicidad, esta Política será
              actualizada para indicar:
            </p>

            <ul>
              <li>Qué proveedor se utiliza.</li>
              <li>Qué información recopila.</li>
              <li>Cuál es la finalidad.</li>
              <li>Cuánto tiempo se conserva.</li>
              <li>Cómo puede aceptarse o rechazarse.</li>
            </ul>

            <p>
              Cuando resulte necesario, las cookies opcionales no se activarán
              hasta que el usuario otorgue su consentimiento.
            </p>
          </section>

          <section id="duracion">
            <h2>11. Duración de las cookies</h2>

            <p>
              Dependiendo de su funcionamiento, las tecnologías utilizadas
              pueden clasificarse como:
            </p>

            <h3>Cookies de sesión</h3>

            <p>
              Se eliminan o dejan de utilizarse cuando el usuario cierra el
              navegador, la pestaña o finaliza la sesión.
            </p>

            <h3>Cookies persistentes</h3>

            <p>
              Permanecen durante un periodo determinado o hasta que el usuario
              las elimina manualmente.
            </p>

            <p>
              La duración puede depender de la función de YOLIA, de la
              configuración del navegador o de los términos establecidos por el
              proveedor externo correspondiente.
            </p>
          </section>

          <section id="administrar">
            <h2>12. Cómo administrar o eliminar cookies</h2>

            <p>
              El usuario puede revisar, bloquear o eliminar cookies desde la
              configuración de su navegador.
            </p>

            <p>Generalmente, estas opciones se encuentran en apartados como:</p>

            <ul>
              <li>Privacidad y seguridad.</li>
              <li>Cookies y datos de sitios.</li>
              <li>Permisos del sitio.</li>
              <li>Borrar datos de navegación.</li>
              <li>Configuración de contenido.</li>
            </ul>

            <p>El usuario también puede:</p>

            <ul>
              <li>Eliminar el almacenamiento local del sitio.</li>
              <li>Utilizar navegación privada.</li>
              <li>Bloquear cookies de terceros.</li>
              <li>Configurar excepciones para sitios específicos.</li>
              <li>Rechazar cookies opcionales mediante el aviso de YOLIA.</li>
            </ul>

            <p>
              Las instrucciones exactas pueden variar según el navegador,
              dispositivo y versión utilizada.
            </p>
          </section>

          <section id="consecuencias">
            <h2>13. Consecuencias de bloquear o eliminar cookies</h2>

            <p>
              El usuario puede bloquear o eliminar cookies desde su navegador.
              Sin embargo, algunas funciones podrían dejar de operar
              correctamente.
            </p>

            <p>Por ejemplo, podría ser necesario:</p>

            <ul>
              <li>Iniciar sesión nuevamente.</li>
              <li>Volver a seleccionar el idioma.</li>
              <li>Configurar otra vez las preferencias.</li>
              <li>Repetir determinados pasos del proceso de pago.</li>
              <li>Volver a aceptar o rechazar cookies.</li>
            </ul>

            <p>
              El bloqueo de tecnologías esenciales puede impedir el acceso a
              ciertas áreas protegidas de YOLIA.
            </p>
          </section>

          <section id="cambios">
            <h2>14. Modificaciones a esta política</h2>

            <p>
              YOLIA podrá actualizar esta Política de Cookies cuando se
              incorporen nuevas tecnologías, proveedores, funciones o cambios
              legales.
            </p>

            <p>
              Las modificaciones importantes podrán comunicarse mediante un
              aviso en la plataforma, un nuevo panel de consentimiento o un
              correo electrónico.
            </p>

            <p>
              La fecha de la versión vigente se mostrará al principio de esta
              página.
            </p>
          </section>

          <section id="contacto">
            <h2>15. Contacto</h2>

            <p>
              Para dudas relacionadas con cookies, almacenamiento local,
              privacidad o tecnologías de seguimiento, puedes comunicarte
              mediante:
            </p>

            <div className="legal-contact-card">
              <span aria-hidden="true">✉️</span>

              <div>
                <strong>Correo electrónico</strong>

                <a href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>
          </section>

          <section className="legal-final-note">
            <h2>Elección del usuario</h2>

            <p>
              El usuario conserva el control sobre las cookies opcionales y
              puede cambiar la configuración de su navegador en cualquier
              momento. Las tecnologías esenciales se utilizan únicamente para
              proporcionar y proteger las funciones solicitadas.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link to="/privacidad" className="legal-secondary-button">
              Aviso de privacidad
            </Link>

            <Link to="/terminos" className="legal-secondary-button">
              Términos y condiciones
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
