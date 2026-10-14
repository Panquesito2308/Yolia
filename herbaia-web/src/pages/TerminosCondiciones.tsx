import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

export default function TerminosCondiciones() {
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Información legal</span>

          <h1>Términos y Condiciones</h1>

          <p>
            Conoce las reglas aplicables al acceso y uso de la plataforma
            YOLIA, sus herramientas de inteligencia artificial y sus servicios
            Premium.
          </p>

          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Contenido</h2>

          <nav aria-label="Contenido de los términos y condiciones">
            <a href="#aceptacion">1. Aceptación</a>
            <a href="#descripcion">2. Descripción de YOLIA</a>
            <a href="#registro">3. Registro y cuentas</a>
            <a href="#uso-permitido">4. Uso permitido</a>
            <a href="#uso-prohibido">5. Conductas prohibidas</a>
            <a href="#inteligencia-artificial">6. Inteligencia artificial</a>
            <a href="#informacion-medica">7. Información médica</a>
            <a href="#uso-plantas">8. Uso responsable de plantas</a>
            <a href="#contenido">9. Contenido y fuentes</a>
            <a href="#fotografias">10. Fotografías</a>
            <a href="#premium">11. Servicios Premium</a>
            <a href="#stripe">12. Pagos con Stripe</a>
            <a href="#cancelaciones">13. Cancelaciones</a>
            <a href="#reembolsos">14. Reembolsos</a>
            <a href="#propiedad">15. Propiedad intelectual</a>
            <a href="#disponibilidad">16. Disponibilidad</a>
            <a href="#responsabilidad">17. Responsabilidad</a>
            <a href="#suspension">18. Suspensión de cuentas</a>
            <a href="#terceros">19. Servicios de terceros</a>
            <a href="#modificaciones">20. Modificaciones</a>
            <a href="#legislacion">21. Legislación aplicable</a>
            <a href="#contacto">22. Contacto</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              Los presentes Términos y Condiciones regulan el acceso y uso de
              <strong> YOLIA</strong>, incluyendo su sitio web, aplicación
              móvil, catálogo de plantas, sistema de identificación asistida,
              funciones de usuario y servicios Premium.
            </p>

            <p>
              Al acceder, registrarse o utilizar la plataforma, el usuario
              reconoce haber leído y comprendido estos términos.
            </p>
          </section>

          <section id="aceptacion">
            <h2>1. Aceptación de los términos</h2>

            <p>
              Al utilizar YOLIA, el usuario acepta sujetarse a estos Términos y
              Condiciones, al Aviso de Privacidad, al Aviso Médico, a la
              Política de Cookies y, cuando corresponda, a la Política de
              Reembolsos.
            </p>

            <p>
              Si el usuario no está de acuerdo con alguna disposición, deberá
              abstenerse de utilizar la plataforma o las funciones relacionadas
              con dicha disposición.
            </p>
          </section>

          <section id="descripcion">
            <h2>2. Descripción de YOLIA</h2>

            <p>
              YOLIA es una plataforma tecnológica orientada a la consulta de
              información sobre plantas medicinales y a la identificación
              aproximada de plantas mediante herramientas de inteligencia
              artificial.
            </p>

            <p>Entre sus funciones pueden encontrarse:</p>

            <ul>
              <li>Consulta del catálogo de plantas medicinales.</li>
              <li>Búsqueda por nombre, categoría o características.</li>
              <li>Consulta de usos tradicionales e información documental.</li>
              <li>Identificación aproximada de plantas mediante fotografías.</li>
              <li>Administración de favoritos.</li>
              <li>Historial de consultas o escaneos.</li>
              <li>Creación y administración de perfiles.</li>
              <li>Acceso a beneficios adicionales mediante YOLIA Premium.</li>
            </ul>

            <p>
              Algunas funciones pueden cambiar, añadirse, limitarse o
              eliminarse conforme evolucione la plataforma.
            </p>
          </section>

          <section id="registro">
            <h2>3. Registro y cuentas de usuario</h2>

            <p>
              Algunas funciones requieren crear una cuenta. Al registrarse, el
              usuario se compromete a proporcionar información correcta y
              mantenerla actualizada.
            </p>

            <p>El usuario es responsable de:</p>

            <ul>
              <li>Proteger su contraseña y datos de acceso.</li>
              <li>No compartir su cuenta con personas no autorizadas.</li>
              <li>
                Informar a YOLIA cuando detecte un acceso desconocido o
                actividad sospechosa.
              </li>
              <li>
                Revisar que los datos asociados a su cuenta sean correctos.
              </li>
              <li>
                Utilizar la cuenta de conformidad con estos términos y la
                legislación aplicable.
              </li>
            </ul>

            <p>
              YOLIA no solicitará la contraseña del usuario mediante mensajes
              informales, redes sociales o comunicaciones ajenas a sus canales
              oficiales.
            </p>
          </section>

          <section id="uso-permitido">
            <h2>4. Uso permitido</h2>

            <p>
              YOLIA puede utilizarse con fines personales, educativos,
              informativos y de consulta.
            </p>

            <p>El usuario podrá:</p>

            <ul>
              <li>Consultar información disponible en la plataforma.</li>
              <li>Guardar plantas como favoritas.</li>
              <li>Utilizar las herramientas de escaneo habilitadas.</li>
              <li>Administrar su perfil e información personal.</li>
              <li>Contratar servicios Premium cuando estén disponibles.</li>
              <li>
                Reportar información incorrecta o problemas de funcionamiento.
              </li>
            </ul>

            <p>
              El uso académico o educativo de la información deberá respetar
              las fuentes, referencias y derechos correspondientes.
            </p>
          </section>

          <section id="uso-prohibido">
            <h2>5. Conductas prohibidas</h2>

            <p>Queda prohibido utilizar YOLIA para:</p>

            <ul>
              <li>Realizar actividades ilegales, fraudulentas o engañosas.</li>
              <li>Intentar acceder a cuentas, servidores o áreas restringidas.</li>
              <li>
                Alterar, dañar, desactivar o interferir con el funcionamiento
                de la plataforma.
              </li>
              <li>
                Introducir virus, código malicioso, programas automatizados o
                herramientas destinadas a afectar el servicio.
              </li>
              <li>
                Extraer masivamente información mediante bots, scraping u otros
                mecanismos no autorizados.
              </li>
              <li>
                Copiar, revender o redistribuir la base de datos de YOLIA sin
                autorización.
              </li>
              <li>
                Suplantar la identidad de otra persona, institución o miembro
                del equipo.
              </li>
              <li>
                Utilizar resultados de la plataforma para emitir diagnósticos,
                recetas o tratamientos médicos sin autorización profesional.
              </li>
              <li>
                Subir fotografías que vulneren derechos de terceros o contengan
                material ilegal.
              </li>
              <li>
                Evadir límites de uso, restricciones de cuenta o mecanismos de
                seguridad.
              </li>
            </ul>
          </section>

          <section id="inteligencia-artificial">
            <h2>6. Identificación mediante inteligencia artificial</h2>

            <div className="legal-highlight">
              <strong>
                Los resultados de inteligencia artificial son aproximaciones y
                pueden ser incorrectos.
              </strong>
            </div>

            <p>
              La función de escaneo utiliza modelos computacionales para
              comparar una fotografía con patrones aprendidos durante su
              entrenamiento.
            </p>

            <p>La precisión puede verse afectada por:</p>

            <ul>
              <li>Iluminación insuficiente o excesiva.</li>
              <li>Fotografías borrosas o incompletas.</li>
              <li>Ángulo, distancia y enfoque de la cámara.</li>
              <li>Presencia de varios objetos o plantas en una imagen.</li>
              <li>Daños, enfermedades o cambios en la planta.</li>
              <li>Especies con características visuales similares.</li>
              <li>Limitaciones del conjunto de datos utilizado.</li>
              <li>Plantas que todavía no estén registradas en el sistema.</li>
            </ul>

            <p>
              El resultado no constituye una identificación botánica
              definitiva. Antes de tocar, preparar, consumir o administrar una
              planta, el usuario deberá verificar su identidad con una persona
              experta o profesional competente.
            </p>
          </section>

          <section id="informacion-medica">
            <h2>7. Información médica y sanitaria</h2>

            <div className="legal-warning">
              <strong>
                YOLIA no sustituye una consulta médica, diagnóstico,
                prescripción ni tratamiento profesional.
              </strong>
            </div>

            <p>
              La información publicada tiene fines educativos e informativos.
              No deberá interpretarse como:
            </p>

            <ul>
              <li>Diagnóstico médico.</li>
              <li>Receta o prescripción.</li>
              <li>Indicación de dosis.</li>
              <li>Garantía de curación o efectividad.</li>
              <li>Autorización para suspender medicamentos.</li>
              <li>Recomendación médica personalizada.</li>
              <li>Sustitución de atención de urgencia.</li>
            </ul>

            <p>
              Ante síntomas, enfermedades, reacciones adversas, intoxicaciones
              o emergencias, el usuario deberá buscar atención profesional y no
              depender de la plataforma.
            </p>
          </section>

          <section id="uso-plantas">
            <h2>8. Uso responsable de plantas medicinales</h2>

            <p>
              El hecho de que una planta sea considerada natural o tenga un uso
              tradicional no significa que sea segura para todas las personas.
            </p>

            <p>Las plantas pueden:</p>

            <ul>
              <li>Provocar alergias o reacciones adversas.</li>
              <li>Interactuar con medicamentos.</li>
              <li>Ser tóxicas en determinadas cantidades.</li>
              <li>Tener partes comestibles y otras partes peligrosas.</li>
              <li>
                Producir efectos distintos según la preparación o la dosis.
              </li>
              <li>
                Representar riesgos durante el embarazo o la lactancia.
              </li>
              <li>
                Afectar de forma diferente a niñas, niños, adultos mayores y
                personas con enfermedades preexistentes.
              </li>
              <li>Confundirse con especies tóxicas de apariencia similar.</li>
            </ul>

            <p>
              El usuario es responsable de consultar a un médico, farmacéutico,
              especialista en toxicología o profesional competente antes de
              consumir o utilizar una planta con fines medicinales.
            </p>
          </section>

          <section id="contenido">
            <h2>9. Contenido, referencias y fuentes</h2>

            <p>
              YOLIA procura utilizar información procedente de publicaciones,
              instituciones y fuentes consideradas confiables.
            </p>

            <p>
              Sin embargo, el conocimiento científico, botánico y sanitario
              puede actualizarse. Por ello:
            </p>

            <ul>
              <li>
                La información podrá modificarse cuando existan nuevas
                evidencias.
              </li>
              <li>
                Los nombres científicos o clasificaciones pueden cambiar.
              </li>
              <li>
                Los usos tradicionales no necesariamente equivalen a eficacia
                clínica comprobada.
              </li>
              <li>
                Las referencias externas pertenecen a sus respectivos autores
                o instituciones.
              </li>
              <li>
                El usuario deberá revisar la fuente y fecha de la información
                antes de tomar decisiones.
              </li>
            </ul>
          </section>

          <section id="fotografias">
            <h2>10. Fotografías de perfil y fotografías de plantas</h2>

            <h3>Fotografías de perfil</h3>

            <p>
              Las fotografías de perfil se utilizarán únicamente para
              representar visualmente la cuenta del usuario.
            </p>

            <p>YOLIA no utilizará las fotografías de perfil para:</p>

            <ul>
              <li>Entrenar modelos de inteligencia artificial.</li>
              <li>Realizar reconocimiento facial.</li>
              <li>Crear datos biométricos.</li>
              <li>Realizar publicidad personalizada.</li>
              <li>Venderlas o comercializarlas.</li>
            </ul>

            <h3>Fotografías de plantas</h3>

            <p>
              Las fotografías enviadas mediante la función de escaneo se
              procesarán para proporcionar el resultado solicitado. No serán
              expuestas públicamente ni mostradas a otros usuarios.
            </p>

            <p>
              Si YOLIA desea utilizar una fotografía para mejorar o entrenar sus
              modelos, deberá solicitar una autorización específica y opcional.
            </p>

            <div className="legal-warning">
              <strong>Recomendación:</strong> evita incluir rostros, documentos,
              placas, domicilios u otros datos personales en las fotografías de
              plantas.
            </div>
          </section>

          <section id="premium">
            <h2>11. Servicios y suscripciones Premium</h2>

            <p>
              YOLIA podrá ofrecer planes Premium con herramientas o beneficios
              adicionales. Antes de contratar, el usuario deberá revisar:
            </p>

            <ul>
              <li>Precio total aplicable.</li>
              <li>Duración del plan.</li>
              <li>Funciones incluidas.</li>
              <li>Frecuencia de cobro.</li>
              <li>Condiciones de renovación.</li>
              <li>Procedimiento de cancelación.</li>
              <li>Política de reembolsos vigente.</li>
            </ul>

            <p>
              Las características y precios visibles durante la contratación
              serán los aplicables a esa operación, salvo error evidente o
              modificación aceptada por el usuario.
            </p>

            <p>
              El acceso a funciones Premium se habilitará después de recibir la
              confirmación válida del pago.
            </p>
          </section>

          <section id="stripe">
            <h2>12. Procesamiento de pagos mediante Stripe</h2>

            <div className="legal-highlight">
              <strong>
                Los pagos electrónicos de YOLIA serán procesados mediante
                Stripe.
              </strong>
            </div>

            <p>
              Al iniciar una compra, el usuario podrá ser dirigido a una
              interfaz administrada o proporcionada por Stripe.
            </p>

            <p>YOLIA no almacena directamente:</p>

            <ul>
              <li>Números completos de tarjetas.</li>
              <li>Códigos CVV o CVC.</li>
              <li>Contraseñas bancarias.</li>
              <li>NIP de tarjetas.</li>
              <li>Datos completos del método de pago.</li>
            </ul>

            <p>
              YOLIA podrá recibir información limitada de la operación, como el
              identificador de la transacción, estado del pago, vigencia de la
              suscripción y datos generales necesarios para administrar el
              servicio.
            </p>

            <p>
              El procesamiento de los datos financieros se encuentra sujeto
              también a los términos y políticas de Stripe.
            </p>

            <p>
              Aunque Stripe procese la operación financiera, las dudas sobre el
              servicio contratado con YOLIA podrán enviarse a{" "}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </section>

          <section id="cancelaciones">
            <h2>13. Renovación y cancelación de suscripciones</h2>

            <p>
              Cuando un plan tenga renovación automática, dicha condición deberá
              mostrarse antes de completar la contratación.
            </p>

            <p>
              El usuario podrá solicitar o gestionar la cancelación por los
              medios disponibles en la plataforma. La cancelación evita futuros
              cobros, pero no elimina automáticamente el periodo ya pagado.
            </p>

            <p>
              Salvo que se indique otra condición durante la contratación, el
              usuario podrá conservar los beneficios Premium hasta que termine
              el periodo cubierto por el último pago confirmado.
            </p>

            <p>
              Eliminar la aplicación o dejar de utilizar la cuenta no equivale
              necesariamente a cancelar una suscripción activa.
            </p>
          </section>

          <section id="reembolsos">
            <h2>14. Reembolsos y aclaraciones de pago</h2>

            <p>
              Las solicitudes de reembolso se evaluarán conforme a la Política
              de Reembolsos vigente, las características de la operación y los
              derechos que correspondan al consumidor.
            </p>

            <p>
              Para solicitar una aclaración, el usuario deberá proporcionar:
            </p>

            <ul>
              <li>Correo asociado a su cuenta.</li>
              <li>Fecha aproximada del cargo.</li>
              <li>Importe cobrado.</li>
              <li>Identificador o comprobante disponible.</li>
              <li>Motivo de la solicitud.</li>
            </ul>

            <p>
              YOLIA podrá solicitar información adicional para verificar la
              operación, sin pedir contraseñas, códigos de seguridad ni datos
              completos de la tarjeta.
            </p>

            <p>
              Los tiempos de procesamiento bancario posteriores a la
              autorización de un reembolso pueden depender de Stripe, del banco
              emisor o del método de pago.
            </p>

            <Link to="/reembolsos">Consultar Política de Reembolsos</Link>
          </section>

          <section id="propiedad">
            <h2>15. Propiedad intelectual</h2>

            <p>
              Salvo que se indique lo contrario, los elementos propios de YOLIA,
              como su nombre, logotipo, diseño, interfaz, estructura, código,
              textos originales y materiales desarrollados para la plataforma,
              están protegidos por los derechos que resulten aplicables.
            </p>

            <p>
              Las fotografías, publicaciones, nombres comerciales, bases de
              datos o materiales de terceros pertenecen a sus respectivos
              titulares y se utilizarán conforme a las licencias, permisos o
              reglas aplicables.
            </p>

            <p>El usuario no podrá:</p>

            <ul>
              <li>Presentar el contenido de YOLIA como propio.</li>
              <li>Eliminar créditos, avisos o referencias.</li>
              <li>Revender o distribuir la base de datos.</li>
              <li>
                Copiar partes sustanciales del diseño o funcionamiento con fines
                comerciales no autorizados.
              </li>
              <li>
                Utilizar la marca YOLIA de manera que genere confusión sobre una
                asociación o respaldo inexistente.
              </li>
            </ul>
          </section>

          <section id="disponibilidad">
            <h2>16. Disponibilidad y modificaciones del servicio</h2>

            <p>
              YOLIA procurará mantener la plataforma disponible, pero no puede
              garantizar que funcione sin interrupciones o errores en todo
              momento.
            </p>

            <p>El servicio puede verse afectado por:</p>

            <ul>
              <li>Mantenimiento programado o urgente.</li>
              <li>Actualizaciones de software.</li>
              <li>Fallas de Internet o infraestructura.</li>
              <li>Problemas de proveedores externos.</li>
              <li>Incidentes de seguridad.</li>
              <li>Eventos fuera del control razonable de YOLIA.</li>
            </ul>

            <p>
              YOLIA podrá modificar o retirar funciones cuando sea necesario,
              procurando informar con anticipación cuando el cambio afecte de
              manera importante un servicio pagado.
            </p>
          </section>

          <section id="responsabilidad">
            <h2>17. Limitación de responsabilidad</h2>

            <p>
              YOLIA proporciona herramientas informativas y tecnológicas. El
              usuario es responsable de las decisiones que tome a partir de la
              información o los resultados obtenidos.
            </p>

            <p>
              En la medida permitida por la legislación aplicable, YOLIA no será
              responsable por consecuencias derivadas de:
            </p>

            <ul>
              <li>Una identificación incorrecta de una planta.</li>
              <li>El consumo, preparación o aplicación de plantas.</li>
              <li>La sustitución de atención médica profesional.</li>
              <li>El incumplimiento de advertencias mostradas.</li>
              <li>El uso de información desactualizada o fuera de contexto.</li>
              <li>
                Fotografías deficientes o datos incorrectos proporcionados por
                el usuario.
              </li>
              <li>Accesos provocados por el descuido de credenciales.</li>
              <li>Fallas atribuibles a servicios externos.</li>
            </ul>

            <div className="legal-warning">
              Ninguna cláusula de estos términos pretende eliminar derechos que
              la legislación reconozca obligatoriamente a los consumidores.
            </div>
          </section>

          <section id="suspension">
            <h2>18. Suspensión o eliminación de cuentas</h2>

            <p>
              YOLIA podrá limitar, suspender o cancelar una cuenta cuando existan
              indicios razonables de:
            </p>

            <ul>
              <li>Fraude o suplantación de identidad.</li>
              <li>Ataques, intentos de intrusión o abuso del sistema.</li>
              <li>Uso automatizado no autorizado.</li>
              <li>Incumplimiento grave o repetido de estos términos.</li>
              <li>Uso ilegal de la plataforma.</li>
              <li>Manipulación de pagos o suscripciones.</li>
              <li>Riesgos para otros usuarios o para la seguridad del servicio.</li>
            </ul>

            <p>
              Cuando las circunstancias lo permitan, se informará al usuario y
              se le ofrecerá un medio para aclarar la situación.
            </p>
          </section>

          <section id="terceros">
            <h2>19. Servicios y enlaces de terceros</h2>

            <p>
              YOLIA puede utilizar o mostrar servicios, enlaces y recursos
              operados por terceros, como:
            </p>

            <ul>
              <li>Stripe para pagos.</li>
              <li>Google para autenticación.</li>
              <li>Servicios de alojamiento y almacenamiento.</li>
              <li>Fuentes científicas, académicas o institucionales.</li>
            </ul>

            <p>
              Cada proveedor puede aplicar sus propios términos y políticas.
              YOLIA no controla completamente la disponibilidad o contenido de
              servicios externos.
            </p>
          </section>

          <section id="modificaciones">
            <h2>20. Modificaciones a estos términos</h2>

            <p>
              YOLIA podrá actualizar estos Términos y Condiciones para reflejar
              cambios legales, tecnológicos, comerciales o funcionales.
            </p>

            <p>
              Cuando una modificación sea importante, se podrá informar dentro
              de la plataforma, mediante correo electrónico o por otro medio
              razonable.
            </p>

            <p>
              La fecha de la versión vigente se mostrará al principio de esta
              página.
            </p>
          </section>

          <section id="legislacion">
            <h2>21. Legislación aplicable</h2>

            <p>
              Estos términos se interpretarán conforme a la legislación
              aplicable en los Estados Unidos Mexicanos, sin limitar los
              derechos obligatorios que correspondan a los usuarios y
              consumidores.
            </p>

            <p>
              Antes de iniciar una controversia, las partes procurarán resolver
              la situación mediante comunicación y atención directa.
            </p>
          </section>

          <section id="contacto">
            <h2>22. Contacto y soporte</h2>

            <p>
              Para dudas sobre estos términos, pagos, suscripciones, cuentas o
              funcionamiento de la plataforma, puedes comunicarte mediante:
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
            <h2>Aceptación final</h2>

            <p>
              Al continuar utilizando YOLIA, el usuario reconoce haber tenido
              acceso a estos Términos y Condiciones y acepta cumplir las reglas
              aplicables a las funciones que utilice.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link to="/privacidad" className="legal-secondary-button">
              Aviso de privacidad
            </Link>

            <Link to="/aviso-medico" className="legal-secondary-button">
              Aviso médico
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}