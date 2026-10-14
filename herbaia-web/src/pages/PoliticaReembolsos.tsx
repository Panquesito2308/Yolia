import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

export default function PoliticaReembolsos() {
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Pagos y suscripciones</span>

          <h1>Política de Reembolsos</h1>

          <p>
            Conoce las condiciones aplicables a cancelaciones, aclaraciones y
            solicitudes de reembolso relacionadas con YOLIA Premium.
          </p>

          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Contenido</h2>

          <nav aria-label="Contenido de la política de reembolsos">
            <a href="#alcance">1. Alcance</a>
            <a href="#stripe">2. Pagos con Stripe</a>
            <a href="#cancelacion">3. Cancelación</a>
            <a href="#reembolso">4. Solicitud de reembolso</a>
            <a href="#casos">5. Casos que pueden revisarse</a>
            <a href="#no-aplica">6. Casos sin reembolso automático</a>
            <a href="#duplicados">7. Cargos duplicados</a>
            <a href="#no-reconocidos">8. Cargos no reconocidos</a>
            <a href="#fallas">9. Fallas del servicio</a>
            <a href="#promociones">10. Promociones</a>
            <a href="#plazos">11. Plazos</a>
            <a href="#informacion">12. Información necesaria</a>
            <a href="#resultado">13. Resolución</a>
            <a href="#banco">14. Procesamiento bancario</a>
            <a href="#contracargos">15. Contracargos</a>
            <a href="#cambios">16. Modificaciones</a>
            <a href="#contacto">17. Contacto</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              Esta Política de Reembolsos regula las solicitudes relacionadas
              con pagos y suscripciones de <strong>YOLIA Premium</strong>.
            </p>

            <p>
              Cada solicitud será revisada de manera individual, considerando
              las características de la operación, el uso del servicio y los
              derechos aplicables al usuario.
            </p>
          </section>

          <section id="alcance">
            <h2>1. Alcance de esta política</h2>

            <p>
              Esta política se aplica a pagos realizados directamente por
              servicios o suscripciones ofrecidas por YOLIA.
            </p>

            <p>Puede incluir:</p>

            <ul>
              <li>Suscripciones mensuales.</li>
              <li>Renovaciones automáticas.</li>
              <li>Planes Premium.</li>
              <li>Compras digitales habilitadas dentro de la plataforma.</li>
              <li>Cargos procesados mediante Stripe.</li>
            </ul>

            <p>
              Si una compra se realiza mediante una tienda externa, como una
              tienda de aplicaciones, el reembolso puede estar sujeto también a
              las políticas de dicha tienda.
            </p>
          </section>

          <section id="stripe">
            <h2>2. Procesamiento de pagos mediante Stripe</h2>

            <div className="legal-highlight">
              <strong>
                Los pagos electrónicos de YOLIA son procesados mediante Stripe.
              </strong>
            </div>

            <p>
              Stripe administra el procesamiento técnico de la operación
              financiera. YOLIA puede recibir información limitada relacionada
              con el pago, como:
            </p>

            <ul>
              <li>Estado de la transacción.</li>
              <li>Importe y moneda.</li>
              <li>Identificador de la operación.</li>
              <li>Fecha del cargo.</li>
              <li>Estado de la suscripción.</li>
              <li>Información general del método de pago.</li>
            </ul>

            <p>
              YOLIA no almacena directamente el número completo de la tarjeta,
              el código CVV, el NIP bancario ni las credenciales completas del
              método de pago.
            </p>

            <p>
              Las solicitudes relacionadas con el servicio contratado deberán
              enviarse a YOLIA. El movimiento financiero correspondiente podrá
              procesarse mediante Stripe.
            </p>
          </section>

          <section id="cancelacion">
            <h2>3. Cancelación de una suscripción</h2>

            <p>
              El usuario podrá cancelar su suscripción mediante las opciones
              disponibles en su cuenta o solicitando ayuda al correo oficial.
            </p>

            <div className="legal-warning">
              <strong>Importante:</strong> eliminar la aplicación, cerrar la
              cuenta o dejar de utilizar YOLIA no equivale necesariamente a
              cancelar una suscripción activa.
            </div>

            <p>
              Cuando la cancelación se complete correctamente:
            </p>

            <ul>
              <li>No deberán generarse nuevas renovaciones.</li>
              <li>
                El usuario podrá conservar los beneficios hasta terminar el
                periodo ya pagado, salvo que se informe otra condición.
              </li>
              <li>
                La cancelación no genera automáticamente el reembolso del
                periodo actual.
              </li>
            </ul>

            <p>
              Se recomienda realizar la cancelación antes de la siguiente fecha
              de cobro.
            </p>
          </section>

          <section id="reembolso">
            <h2>4. Solicitud de reembolso</h2>

            <p>
              Una solicitud de reembolso no se aprueba automáticamente. Cada
              caso deberá revisarse antes de emitir una resolución.
            </p>

            <p>
              El usuario deberá contactar a YOLIA tan pronto como detecte el
              problema relacionado con el pago.
            </p>

            <p>
              La solicitud debe enviarse a:
            </p>

            <div className="legal-info-box">
              <strong>Correo de pagos y soporte:</strong>

              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </div>

            <p>
              El envío de la solicitud no garantiza que el reembolso sea
              aprobado.
            </p>
          </section>

          <section id="casos">
            <h2>5. Casos que pueden ser revisados</h2>

            <p>
              YOLIA podrá evaluar solicitudes relacionadas con situaciones como:
            </p>

            <ul>
              <li>Cobro duplicado por la misma operación.</li>
              <li>
                Renovación posterior a una cancelación correctamente
                registrada.
              </li>
              <li>
                Cobro realizado cuando el servicio Premium no fue activado.
              </li>
              <li>
                Problema técnico grave que haya impedido utilizar las funciones
                contratadas durante un periodo relevante.
              </li>
              <li>
                Error comprobable en el precio mostrado durante la contratación.
              </li>
              <li>
                Operación no reconocida que requiera investigación.
              </li>
              <li>
                Cobro efectuado después de que YOLIA confirmara la cancelación.
              </li>
              <li>
                Situaciones en las que la legislación aplicable obligue a
                devolver el pago.
              </li>
            </ul>

            <p>
              La existencia de uno de estos supuestos no significa que el
              reembolso sea inmediato. YOLIA podrá solicitar información
              adicional para verificar el caso.
            </p>
          </section>

          <section id="no-aplica">
            <h2>6. Casos que no generan reembolso automático</h2>

            <p>
              Generalmente, no se otorgará un reembolso automático cuando:
            </p>

            <ul>
              <li>
                El usuario olvidó cancelar antes de una renovación claramente
                informada.
              </li>
              <li>
                La cuenta fue utilizada durante una parte significativa del
                periodo pagado.
              </li>
              <li>
                El usuario cambió de opinión después de utilizar las funciones
                Premium.
              </li>
              <li>
                El dispositivo del usuario no cumple los requisitos técnicos.
              </li>
              <li>
                El problema se debe a la conexión a Internet del usuario.
              </li>
              <li>
                El usuario compartió su contraseña o permitió el acceso a su
                cuenta.
              </li>
              <li>
                La cuenta fue suspendida por fraude, abuso o incumplimiento
                grave de los términos.
              </li>
              <li>
                Se eliminó la aplicación sin cancelar la suscripción.
              </li>
              <li>
                El usuario no utilizó el servicio durante el periodo contratado.
              </li>
              <li>
                El pago fue realizado con una promoción que indicaba condiciones
                especiales.
              </li>
            </ul>

            <div className="legal-warning">
              Esta sección no limita los derechos que la legislación reconozca
              obligatoriamente a los consumidores.
            </div>
          </section>

          <section id="duplicados">
            <h2>7. Cargos duplicados</h2>

            <p>
              Si el usuario identifica dos o más cargos correspondientes a la
              misma operación, deberá enviar:
            </p>

            <ul>
              <li>Correo asociado a su cuenta.</li>
              <li>Fecha de los cargos.</li>
              <li>Importe de cada operación.</li>
              <li>Captura o comprobante donde aparezcan los movimientos.</li>
              <li>
                Identificador de transacción, cuando se encuentre disponible.
              </li>
            </ul>

            <p>
              Por seguridad, la captura deberá ocultar el número completo de la
              tarjeta, el código CVV, contraseñas y cualquier dato bancario
              confidencial.
            </p>

            <p>
              Si se confirma que hubo un cobro duplicado atribuible al proceso
              de YOLIA o Stripe, podrá gestionarse la devolución de la operación
              adicional.
            </p>
          </section>

          <section id="no-reconocidos">
            <h2>8. Cargos no reconocidos</h2>

            <p>
              Si el usuario no reconoce un cargo relacionado con YOLIA, deberá:
            </p>

            <ul>
              <li>Cambiar inmediatamente la contraseña de su cuenta.</li>
              <li>Cerrar las sesiones abiertas.</li>
              <li>Contactar a YOLIA.</li>
              <li>Revisar si otra persona tuvo acceso al dispositivo.</li>
              <li>Contactar a su banco cuando resulte necesario.</li>
            </ul>

            <p>
              YOLIA podrá suspender temporalmente la cuenta o la suscripción
              mientras se investiga la operación.
            </p>

            <p>
              La investigación puede requerir la colaboración de Stripe, del
              banco emisor y del titular de la cuenta.
            </p>

            <div className="legal-warning">
              YOLIA nunca solicitará por correo el número completo de la
              tarjeta, el CVV, contraseñas bancarias, códigos de verificación o
              NIP.
            </div>
          </section>

          <section id="fallas">
            <h2>9. Fallas o indisponibilidad del servicio</h2>

            <p>
              La presencia de un error temporal no genera automáticamente un
              reembolso.
            </p>

            <p>
              Antes de solicitar una devolución, el usuario deberá reportar el
              problema para que el equipo pueda:
            </p>

            <ul>
              <li>Verificar la cuenta y la suscripción.</li>
              <li>Identificar el origen del error.</li>
              <li>Restablecer el acceso.</li>
              <li>Corregir la configuración.</li>
              <li>Proporcionar una solución alternativa.</li>
            </ul>

            <p>
              Cuando una falla grave atribuible a YOLIA impida utilizar de
              manera sustancial el servicio pagado, podrá evaluarse:
            </p>

            <ul>
              <li>Extender el periodo Premium.</li>
              <li>Otorgar un crédito de servicio.</li>
              <li>Realizar un reembolso parcial.</li>
              <li>Realizar un reembolso total, cuando resulte procedente.</li>
            </ul>

            <p>
              La solución dependerá de la duración, gravedad y alcance del
              problema.
            </p>
          </section>

          <section id="promociones">
            <h2>10. Promociones, pruebas y descuentos</h2>

            <p>
              Las promociones y periodos de prueba pueden tener condiciones
              particulares.
            </p>

            <p>
              Antes de participar, el usuario deberá revisar:
            </p>

            <ul>
              <li>Duración de la promoción.</li>
              <li>Precio posterior al periodo promocional.</li>
              <li>Fecha de renovación.</li>
              <li>Requisitos de elegibilidad.</li>
              <li>Límites por usuario o cuenta.</li>
              <li>Condiciones de cancelación.</li>
            </ul>

            <p>
              Cuando una prueba requiera un método de pago, podrá convertirse en
              una suscripción pagada al finalizar el periodo, siempre que esa
              condición se haya mostrado previamente.
            </p>
          </section>

          <section id="plazos">
            <h2>11. Plazo para presentar una solicitud</h2>

            <p>
              El usuario deberá enviar la solicitud tan pronto como detecte el
              cargo o problema.
            </p>

            <p>
              Presentar una solicitud rápidamente facilita la localización de la
              operación y la revisión de los registros.
            </p>

            <p>
              YOLIA podrá rechazar solicitudes presentadas después de un periodo
              excesivamente prolongado cuando ya no sea posible verificar la
              operación, salvo que la legislación aplicable establezca lo
              contrario.
            </p>
          </section>

          <section id="informacion">
            <h2>12. Información necesaria para revisar el caso</h2>

            <p>La solicitud deberá incluir:</p>

            <ul>
              <li>Nombre del titular de la cuenta.</li>
              <li>Correo electrónico registrado en YOLIA.</li>
              <li>Fecha aproximada del pago.</li>
              <li>Importe y moneda.</li>
              <li>Motivo de la solicitud.</li>
              <li>Identificador de la operación, si está disponible.</li>
              <li>Capturas o comprobantes necesarios.</li>
              <li>Descripción de las acciones realizadas antes del problema.</li>
            </ul>

            <p>
              YOLIA podrá solicitar información adicional únicamente cuando sea
              necesaria para comprobar la identidad, localizar el pago o
              prevenir fraude.
            </p>

            <div className="legal-warning">
              No envíes contraseñas, códigos de verificación, CVV, NIP ni
              fotografías completas de la tarjeta.
            </div>
          </section>

          <section id="resultado">
            <h2>13. Resolución de la solicitud</h2>

            <p>
              Después de revisar la información, YOLIA podrá:
            </p>

            <ul>
              <li>Aprobar el reembolso total.</li>
              <li>Aprobar un reembolso parcial.</li>
              <li>Extender el periodo de la suscripción.</li>
              <li>Restablecer el servicio contratado.</li>
              <li>Solicitar información adicional.</li>
              <li>Rechazar la solicitud explicando el motivo general.</li>
            </ul>

            <p>
              La resolución será enviada al correo asociado a la cuenta o al
              correo utilizado durante la solicitud.
            </p>

            <p>
              YOLIA podrá negar una devolución cuando existan indicios de fraude,
              información falsa, abuso del sistema o incumplimiento grave de los
              Términos y Condiciones.
            </p>
          </section>

          <section id="banco">
            <h2>14. Tiempo de procesamiento bancario</h2>

            <p>
              Cuando un reembolso sea aprobado, YOLIA podrá iniciar la operación
              mediante Stripe.
            </p>

            <p>
              Después de iniciarse, el tiempo necesario para que el dinero
              aparezca en la cuenta del usuario puede depender de:
            </p>

            <ul>
              <li>Stripe.</li>
              <li>Banco emisor.</li>
              <li>Tipo de tarjeta.</li>
              <li>Método de pago.</li>
              <li>Días hábiles.</li>
              <li>Procesos internos de la institución financiera.</li>
            </ul>

            <p>
              YOLIA no puede acelerar los procesos internos del banco una vez
              que el reembolso ha sido enviado correctamente.
            </p>
          </section>

          <section id="contracargos">
            <h2>15. Contracargos y disputas bancarias</h2>

            <p>
              Antes de presentar una disputa bancaria, se recomienda contactar a
              YOLIA para intentar resolver el problema.
            </p>

            <p>
              Cuando se inicie un contracargo, YOLIA y Stripe podrán proporcionar
              al banco la información necesaria para demostrar:
            </p>

            <ul>
              <li>La existencia de la cuenta.</li>
              <li>La contratación de la suscripción.</li>
              <li>La aceptación del pago.</li>
              <li>El acceso o uso del servicio.</li>
              <li>La fecha de cancelación, si existe.</li>
              <li>Las comunicaciones relacionadas con la operación.</li>
            </ul>

            <p>
              Una cuenta podrá limitarse temporalmente mientras exista una
              disputa activa relacionada con fraude o falta de pago.
            </p>
          </section>

          <section id="cambios">
            <h2>16. Modificaciones a esta política</h2>

            <p>
              YOLIA podrá actualizar esta Política de Reembolsos para reflejar
              cambios legales, comerciales, técnicos o en el funcionamiento de
              las suscripciones.
            </p>

            <p>
              Las condiciones aplicables a cada compra serán las mostradas y
              aceptadas durante el proceso de contratación, junto con los
              derechos obligatorios que correspondan al consumidor.
            </p>

            <p>
              La fecha de la versión vigente se mostrará al principio de esta
              página.
            </p>
          </section>

          <section id="contacto">
            <h2>17. Contacto para pagos y reembolsos</h2>

            <p>
              Para solicitar una aclaración, cancelación o revisión de pago,
              utiliza el correo oficial:
            </p>

            <div className="legal-contact-card">
              <span aria-hidden="true">✉️</span>

              <div>
                <strong>Correo electrónico</strong>

                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>
            </div>

            <div className="legal-warning">
              No compartas contraseñas, códigos de autenticación, CVV, NIP ni
              números completos de tarjetas.
            </div>
          </section>

          <section className="legal-final-note">
            <h2>Antes de realizar un pago</h2>

            <p>
              Revisa el precio, la duración, la renovación, los beneficios del
              plan y las condiciones de cancelación. Completar el pago significa
              que aceptas las condiciones mostradas durante la contratación.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link to="/premium" className="legal-secondary-button">
              Ver YOLIA Premium
            </Link>

            <Link to="/terminos" className="legal-secondary-button">
              Términos y condiciones
            </Link>

            <Link to="/contacto" className="legal-secondary-button">
              Contacto y soporte
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}

