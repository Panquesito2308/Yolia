import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

export default function AvisoPrivacidad() {
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Información legal</span>
          <h1>Aviso de Privacidad</h1>
          <p>
            Conoce cómo YOLIA recopila, utiliza, almacena y protege tus datos
            personales.
          </p>
          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Contenido</h2>

          <nav aria-label="Contenido del aviso de privacidad">
            <a href="#responsable">1. Responsable</a>
            <a href="#datos">2. Datos recopilados</a>
            <a href="#finalidades">3. Finalidades</a>
            <a href="#perfil">4. Foto de perfil</a>
            <a href="#plantas">5. Fotografías de plantas</a>
            <a href="#google">6. Inicio con Google</a>
            <a href="#stripe">7. Pagos con Stripe</a>
            <a href="#transferencias">8. Compartición de datos</a>
            <a href="#conservacion">9. Conservación</a>
            <a href="#seguridad">10. Seguridad</a>
            <a href="#derechos">11. Derechos ARCO</a>
            <a href="#menores">12. Menores de edad</a>
            <a href="#cambios">13. Modificaciones</a>
            <a href="#contacto">14. Contacto</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              En <strong>YOLIA</strong> respetamos la privacidad de nuestros
              usuarios. Este Aviso de Privacidad explica el tratamiento de los
              datos personales proporcionados al utilizar nuestro sitio web,
              aplicación móvil y servicios relacionados.
            </p>

            <p>
              YOLIA es una plataforma informativa para la consulta e
              identificación asistida de plantas medicinales. La información
              recopilada será tratada únicamente para las finalidades indicadas
              en este documento.
            </p>
          </section>

          <section id="responsable">
            <h2>1. Responsable del tratamiento</h2>

            <p>
              YOLIA es responsable del tratamiento de los datos personales
              obtenidos mediante la plataforma.
            </p>

            <div className="legal-info-box">
              <strong>Correo de privacidad y soporte:</strong>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </div>
          </section>

          <section id="datos">
            <h2>2. Datos personales que podemos recopilar</h2>

            <p>
              Dependiendo de las funciones utilizadas, podremos recopilar los
              siguientes datos:
            </p>

            <ul>
              <li>Nombre o nombre de usuario.</li>
              <li>Correo electrónico.</li>
              <li>Contraseña almacenada mediante mecanismos de cifrado.</li>
              <li>Fotografía de perfil, cuando el usuario decida subirla.</li>
              <li>Datos básicos proporcionados mediante Google Sign-In.</li>
              <li>Plantas agregadas a favoritos.</li>
              <li>Historial de búsquedas, consultas o escaneos.</li>
              <li>Preferencias de idioma y configuración.</li>
              <li>
                Datos técnicos, como dirección IP, navegador, dispositivo,
                sistema operativo, fecha de acceso y registros de errores.
              </li>
              <li>
                Estado de la suscripción, identificador de cliente o referencia
                de pago proporcionada por Stripe.
              </li>
            </ul>

            <p>
              YOLIA no solicita datos personales sensibles como condición para
              utilizar las funciones generales de la plataforma.
            </p>
          </section>

          <section id="finalidades">
            <h2>3. Finalidades del tratamiento</h2>

            <p>Los datos personales podrán utilizarse para:</p>

            <ul>
              <li>Crear y administrar cuentas.</li>
              <li>Verificar la identidad durante el inicio de sesión.</li>
              <li>Mostrar y actualizar el perfil del usuario.</li>
              <li>Guardar favoritos, preferencias e historial.</li>
              <li>Proporcionar las herramientas de identificación de plantas.</li>
              <li>Administrar suscripciones y beneficios Premium.</li>
              <li>Atender preguntas, reportes y solicitudes de soporte.</li>
              <li>Prevenir accesos no autorizados, fraudes y usos indebidos.</li>
              <li>Detectar errores y mejorar el rendimiento de YOLIA.</li>
              <li>
                Enviar avisos indispensables relacionados con la cuenta, la
                seguridad o cambios importantes en el servicio.
              </li>
            </ul>

            <p>
              YOLIA no utilizará los datos personales para finalidades
              incompatibles con las descritas sin informar al usuario y, cuando
              corresponda, solicitar su consentimiento.
            </p>
          </section>

          <section id="perfil">
            <h2>4. Fotografías de perfil</h2>

            <div className="legal-highlight">
              <strong>
                Las fotografías de perfil no serán utilizadas para entrenar
                inteligencia artificial.
              </strong>
            </div>

            <p>
              La fotografía de perfil es opcional y se utilizará exclusivamente
              para representar visualmente la cuenta dentro de YOLIA.
            </p>

            <p>Las fotografías de perfil:</p>

            <ul>
              <li>No serán vendidas ni comercializadas.</li>
              <li>No serán utilizadas con fines publicitarios.</li>
              <li>No serán publicadas fuera de la plataforma.</li>
              <li>No serán utilizadas para reconocimiento facial.</li>
              <li>No serán utilizadas para análisis biométricos.</li>
              <li>
                No serán utilizadas para entrenar modelos de inteligencia
                artificial.
              </li>
              <li>
                No serán compartidas con otros usuarios, salvo en espacios donde
                el propio titular haya elegido mostrar su perfil.
              </li>
            </ul>

            <p>
              El usuario podrá cambiar o eliminar su fotografía desde la
              configuración de su perfil. Cuando se elimine la cuenta, la
              fotografía también será eliminada dentro de los plazos técnicos
              razonables, excepto cuando exista una obligación legal de
              conservación.
            </p>
          </section>

          <section id="plantas">
            <h2>5. Fotografías utilizadas para identificar plantas</h2>

            <p>
              Las fotografías capturadas o seleccionadas para identificar una
              planta son distintas de la fotografía de perfil.
            </p>

            <p>
              Estas imágenes serán procesadas con la finalidad de analizar la
              planta y devolver un resultado aproximado mediante herramientas de
              inteligencia artificial.
            </p>

            <ul>
              <li>No se mostrarán públicamente.</li>
              <li>No aparecerán en el perfil de otros usuarios.</li>
              <li>No se venderán ni se utilizarán con fines publicitarios.</li>
              <li>
                No se utilizarán para identificar personas ni para realizar
                reconocimiento facial.
              </li>
              <li>
                Solo se conservarán cuando sea necesario para prestar la función,
                mantener el historial o cumplir obligaciones aplicables.
              </li>
            </ul>

            <p>
              Si en el futuro YOLIA desea utilizar fotografías de plantas para
              mejorar o entrenar sus modelos, solicitará previamente una
              autorización específica y opcional. Negarse no deberá impedir el
              acceso a las funciones básicas de la cuenta.
            </p>

            <div className="legal-warning">
              <strong>Importante:</strong> se recomienda evitar que aparezcan
              rostros, documentos, domicilios, placas de vehículos u otros datos
              personales al fotografiar una planta.
            </div>
          </section>

          <section id="google">
            <h2>6. Inicio de sesión con Google</h2>

            <p>
              Cuando el usuario elija registrarse o iniciar sesión con Google,
              YOLIA podrá recibir únicamente los datos autorizados durante el
              proceso, como:
            </p>

            <ul>
              <li>Nombre.</li>
              <li>Correo electrónico.</li>
              <li>Imagen de perfil asociada a Google.</li>
              <li>Identificador necesario para autenticar la cuenta.</li>
            </ul>

            <p>
              YOLIA no recibe la contraseña de Google ni obtiene acceso a
              correos, contactos, archivos de Google Drive u otros servicios que
              el usuario no haya autorizado expresamente.
            </p>
          </section>

          <section id="stripe">
            <h2>7. Pagos y suscripciones procesados por Stripe</h2>

            <div className="legal-highlight">
              <strong>
                Los pagos de YOLIA son procesados directamente mediante Stripe.
              </strong>
            </div>

            <p>
              Cuando el usuario contrate una suscripción o servicio de pago, los
              datos financieros serán introducidos y procesados mediante la
              infraestructura de Stripe.
            </p>

            <p>YOLIA no almacena directamente:</p>

            <ul>
              <li>El número completo de la tarjeta.</li>
              <li>El código de seguridad o CVV.</li>
              <li>La contraseña o NIP bancario.</li>
              <li>Los datos completos del método de pago.</li>
            </ul>

            <p>
              YOLIA podrá recibir de Stripe información limitada necesaria para
              administrar la compra, por ejemplo:
            </p>

            <ul>
              <li>Confirmación o rechazo del pago.</li>
              <li>Identificador de la transacción.</li>
              <li>Estado y vigencia de la suscripción.</li>
              <li>Tipo o marca general del método utilizado.</li>
              <li>Últimos dígitos de la tarjeta, cuando Stripe los proporcione.</li>
              <li>Datos de facturación necesarios para la operación.</li>
            </ul>

            <p>
              Stripe trata la información conforme a sus propios términos,
              políticas de privacidad y medidas de seguridad. Las aclaraciones
              relacionadas con cargos, reembolsos o cancelaciones podrán
              gestionarse mediante YOLIA, pero el procesamiento financiero será
              realizado a través de Stripe.
            </p>
          </section>

          <section id="transferencias">
            <h2>8. Compartición y transferencia de información</h2>

            <p>
              YOLIA no vende, alquila ni intercambia los datos personales de los
              usuarios.
            </p>

            <p>
              La información podrá ser comunicada únicamente a proveedores
              necesarios para operar la plataforma, como:
            </p>

            <ul>
              <li>Servicios de alojamiento y almacenamiento.</li>
              <li>Proveedores de autenticación.</li>
              <li>Servicios de correo y soporte.</li>
              <li>Proveedores de seguridad y monitoreo técnico.</li>
              <li>Stripe para el procesamiento de pagos.</li>
              <li>
                Autoridades competentes cuando exista una solicitud legal válida.
              </li>
            </ul>

            <p>
              Solo se comunicará la información razonablemente necesaria para
              cumplir la finalidad correspondiente.
            </p>
          </section>

          <section id="conservacion">
            <h2>9. Conservación y eliminación de los datos</h2>

            <p>
              Los datos personales se conservarán mientras la cuenta permanezca
              activa o durante el tiempo necesario para prestar los servicios
              solicitados.
            </p>

            <p>
              Al solicitar la eliminación de una cuenta, los datos serán
              eliminados, bloqueados o anonimizados dentro de un plazo técnico y
              administrativo razonable. Algunos registros podrán conservarse
              cuando sean necesarios para:
            </p>

            <ul>
              <li>Cumplir obligaciones legales o fiscales.</li>
              <li>Resolver una disputa.</li>
              <li>Investigar actividades fraudulentas.</li>
              <li>Defender derechos legales.</li>
              <li>Mantener respaldos temporales de seguridad.</li>
            </ul>
          </section>

          <section id="seguridad">
            <h2>10. Seguridad de la información</h2>

            <p>
              YOLIA aplicará medidas administrativas, técnicas y organizativas
              razonables para reducir riesgos de:
            </p>

            <ul>
              <li>Acceso no autorizado.</li>
              <li>Alteración o pérdida de datos.</li>
              <li>Divulgación indebida.</li>
              <li>Suplantación de identidad.</li>
              <li>Uso fraudulento de cuentas.</li>
            </ul>

            <p>
              Ningún sistema conectado a Internet puede garantizar seguridad
              absoluta. Por ello, el usuario también deberá utilizar una
              contraseña segura, evitar compartir sus credenciales y cerrar la
              sesión en dispositivos ajenos.
            </p>
          </section>

          <section id="derechos">
            <h2>11. Derechos ARCO y revocación del consentimiento</h2>

            <p>El usuario podrá solicitar:</p>

            <ul>
              <li>
                <strong>Acceso:</strong> conocer qué datos personales conserva
                YOLIA.
              </li>
              <li>
                <strong>Rectificación:</strong> corregir datos incompletos,
                incorrectos o desactualizados.
              </li>
              <li>
                <strong>Cancelación:</strong> solicitar la eliminación o bloqueo
                de los datos cuando sea procedente.
              </li>
              <li>
                <strong>Oposición:</strong> solicitar que los datos no sean
                tratados para determinadas finalidades.
              </li>
            </ul>

            <p>
              También podrá revocar el consentimiento previamente otorgado,
              siempre que la revocación no impida cumplir una obligación legal o
              una relación vigente.
            </p>

            <p>
              Para presentar una solicitud deberá escribir a{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> e indicar:
            </p>

            <ul>
              <li>Nombre completo o nombre asociado a la cuenta.</li>
              <li>Correo electrónico registrado.</li>
              <li>Derecho o solicitud que desea ejercer.</li>
              <li>Descripción clara de los datos involucrados.</li>
              <li>
                Información necesaria para comprobar que es titular de la cuenta.
              </li>
            </ul>

            <p>
              YOLIA podrá solicitar información adicional únicamente cuando sea
              necesaria para verificar la identidad y proteger la cuenta.
            </p>
          </section>

          <section id="menores">
            <h2>12. Menores de edad</h2>

            <p>
              YOLIA no está diseñada para que menores de edad contraten
              suscripciones o proporcionen datos personales sin la supervisión de
              su madre, padre o tutor.
            </p>

            <p>
              Cuando detectemos que se recopilaron datos de un menor sin la
              autorización correspondiente, podrán eliminarse de manera
              preventiva.
            </p>
          </section>

          <section id="cambios">
            <h2>13. Modificaciones al Aviso de Privacidad</h2>

            <p>
              Este Aviso podrá modificarse para reflejar actualizaciones legales,
              nuevas funciones, cambios tecnológicos o ajustes en el tratamiento
              de la información.
            </p>

            <p>
              Las modificaciones importantes se comunicarán dentro de la
              plataforma, mediante correo electrónico o por otro medio razonable.
              La fecha de actualización aparecerá al principio del documento.
            </p>
          </section>

          <section id="contacto">
            <h2>14. Contacto</h2>

            <p>
              Para dudas, solicitudes de privacidad, eliminación de cuenta o
              ejercicio de derechos relacionados con datos personales, puedes
              comunicarte mediante:
            </p>

            <div className="legal-contact-card">
              <span aria-hidden="true">✉️</span>

              <div>
                <strong>Correo electrónico</strong>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>
            </div>
          </section>

          <section className="legal-final-note">
            <h2>Aceptación</h2>

            <p>
              Al utilizar YOLIA, el usuario reconoce haber tenido acceso a este
              Aviso de Privacidad. Cuando una función requiera consentimiento
              específico, este será solicitado por separado.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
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