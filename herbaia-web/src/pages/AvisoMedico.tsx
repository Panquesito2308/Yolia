import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

export default function AvisoMedico() {
  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Información importante de salud</span>

          <h1>Aviso Médico</h1>

          <p>
            Antes de utilizar una planta medicinal o tomar decisiones
            relacionadas con tu salud, revisa cuidadosamente esta información.
          </p>

          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Contenido</h2>

          <nav aria-label="Contenido del aviso médico">
            <a href="#finalidad">1. Finalidad de YOLIA</a>
            <a href="#no-sustituye">2. No sustituye atención médica</a>
            <a href="#emergencias">3. Emergencias médicas</a>
            <a href="#inteligencia-artificial">4. Inteligencia artificial</a>
            <a href="#identificacion">5. Identificación de plantas</a>
            <a href="#riesgos">6. Riesgos de las plantas</a>
            <a href="#medicamentos">7. Interacciones</a>
            <a href="#grupos-riesgo">8. Grupos de riesgo</a>
            <a href="#preparacion">9. Preparación y cantidades</a>
            <a href="#informacion">10. Información publicada</a>
            <a href="#profesionales">11. Consulta profesional</a>
            <a href="#responsabilidad">12. Responsabilidad</a>
            <a href="#reportes">13. Reporte de contenido</a>
            <a href="#contacto">14. Contacto</a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              La información disponible en <strong>YOLIA</strong> tiene
              únicamente fines informativos, educativos, tecnológicos y de
              consulta general.
            </p>

            <p>
              YOLIA no es una clínica, hospital, farmacia, consultorio médico ni
              servicio de atención de emergencias.
            </p>
          </section>

          <section id="finalidad">
            <h2>1. Finalidad de YOLIA</h2>

            <p>
              YOLIA es una plataforma destinada a facilitar la consulta de
              información relacionada con plantas medicinales y a ofrecer una
              identificación visual aproximada mediante herramientas de
              inteligencia artificial.
            </p>

            <p>
              El contenido puede incluir nombres comunes y científicos,
              características de las plantas, usos tradicionales, advertencias,
              referencias y otra información documental.
            </p>

            <div className="legal-highlight">
              <strong>
                La información de YOLIA no constituye una recomendación médica
                personalizada.
              </strong>
            </div>
          </section>

          <section id="no-sustituye">
            <h2>2. YOLIA no sustituye la atención médica</h2>

            <p>
              La información mostrada en la plataforma no debe interpretarse
              como:
            </p>

            <ul>
              <li>Diagnóstico médico.</li>
              <li>Consulta médica profesional.</li>
              <li>Receta o prescripción.</li>
              <li>Indicación de tratamiento.</li>
              <li>Recomendación personalizada de dosis.</li>
              <li>Garantía de prevención, mejoría o curación.</li>
              <li>Autorización para suspender un medicamento.</li>
              <li>Sustitución de estudios clínicos o de laboratorio.</li>
              <li>Sustitución de atención psicológica o psiquiátrica.</li>
            </ul>

            <p>
              Las decisiones relacionadas con la salud deberán tomarse con la
              orientación de un médico, farmacéutico u otro profesional
              debidamente capacitado.
            </p>
          </section>

          <section id="emergencias">
            <h2>3. Emergencias médicas</h2>

            <div className="legal-warning">
              <strong>
                YOLIA no debe utilizarse para atender una emergencia médica.
              </strong>
            </div>

            <p>
              Ante síntomas graves, intoxicación, dificultad para respirar,
              pérdida del conocimiento, convulsiones, sangrado, dolor intenso,
              reacción alérgica u otra situación urgente, busca atención médica
              inmediata.
            </p>

            <p>
              No esperes una respuesta de YOLIA ni intentes resolver una
              emergencia utilizando únicamente plantas, remedios caseros o
              información encontrada en la plataforma.
            </p>
          </section>

          <section id="inteligencia-artificial">
            <h2>4. Limitaciones de la inteligencia artificial</h2>

            <p>
              La herramienta de escaneo utiliza modelos computacionales para
              comparar las características visibles de una fotografía con los
              datos disponibles en el sistema.
            </p>

            <div className="legal-highlight">
              <strong>
                El resultado generado por la inteligencia artificial es una
                estimación y puede ser incorrecto.
              </strong>
            </div>

            <p>La precisión puede disminuir por factores como:</p>

            <ul>
              <li>Fotografías borrosas, oscuras o sobreexpuestas.</li>
              <li>Plantas incompletas o parcialmente ocultas.</li>
              <li>Ángulo y distancia de la cámara.</li>
              <li>Fondos con demasiados objetos.</li>
              <li>Presencia de varias especies en la imagen.</li>
              <li>Especies visualmente similares.</li>
              <li>Plantas jóvenes, secas, dañadas o enfermas.</li>
              <li>Limitaciones del entrenamiento del modelo.</li>
              <li>Especies que aún no formen parte de la base de datos.</li>
            </ul>

            <p>
              El porcentaje de confianza mostrado por el sistema no garantiza
              que la planta haya sido identificada correctamente.
            </p>
          </section>

          <section id="identificacion">
            <h2>5. Verificación de la identidad de una planta</h2>

            <p>
              Antes de consumir, preparar, tocar o aplicar una planta, el usuario
              debe verificar su identidad mediante fuentes confiables y, cuando
              sea necesario, consultar a una persona especializada.
            </p>

            <p>
              Algunas especies pueden tener una apariencia muy similar, aunque
              sus efectos y nivel de toxicidad sean completamente diferentes.
            </p>

            <p>
              Una identificación basada únicamente en una fotografía puede ser
              insuficiente porque puede requerirse revisar:
            </p>

            <ul>
              <li>Hojas.</li>
              <li>Flores.</li>
              <li>Frutos.</li>
              <li>Tallo.</li>
              <li>Raíces.</li>
              <li>Olor.</li>
              <li>Ubicación geográfica.</li>
              <li>Época del año.</li>
              <li>Hábitat y condiciones de crecimiento.</li>
            </ul>

            <div className="legal-warning">
              Nunca consumas una planta silvestre únicamente porque se parece a
              una fotografía o porque la inteligencia artificial mostró un
              resultado probable.
            </div>
          </section>

          <section id="riesgos">
            <h2>6. Riesgos asociados con plantas medicinales</h2>

            <p>
              Que una sustancia sea natural no significa que sea segura para
              todas las personas.
            </p>

            <p>Una planta puede:</p>

            <ul>
              <li>Ser tóxica.</li>
              <li>Provocar alergias.</li>
              <li>Causar irritación en la piel, ojos o vías respiratorias.</li>
              <li>Generar problemas digestivos.</li>
              <li>Afectar el hígado, riñones, corazón u otros órganos.</li>
              <li>Modificar la presión arterial.</li>
              <li>Alterar los niveles de glucosa.</li>
              <li>Provocar somnolencia o cambios neurológicos.</li>
              <li>Interactuar con medicamentos.</li>
              <li>Ser peligrosa para mascotas o animales.</li>
              <li>
                Tener efectos distintos dependiendo de la parte de la planta.
              </li>
            </ul>

            <p>
              La toxicidad también puede variar según la cantidad, forma de
              preparación, frecuencia de uso, edad, peso y estado de salud de la
              persona.
            </p>
          </section>

          <section id="medicamentos">
            <h2>7. Interacciones con medicamentos y tratamientos</h2>

            <p>
              Algunas plantas medicinales pueden aumentar, disminuir o modificar
              el efecto de medicamentos, suplementos y tratamientos médicos.
            </p>

            <p>
              Antes de utilizar una planta, consulta a un profesional si consumes
              medicamentos relacionados con:
            </p>

            <ul>
              <li>Presión arterial.</li>
              <li>Diabetes.</li>
              <li>Coagulación de la sangre.</li>
              <li>Ansiedad, depresión o sueño.</li>
              <li>Epilepsia o convulsiones.</li>
              <li>Problemas cardiacos.</li>
              <li>Tratamientos hormonales.</li>
              <li>Trasplantes.</li>
              <li>Cáncer.</li>
              <li>Enfermedades del hígado o riñones.</li>
            </ul>

            <div className="legal-warning">
              No suspendas, reduzcas ni reemplaces un medicamento recetado sin
              autorización del profesional que supervisa tu tratamiento.
            </div>
          </section>

          <section id="grupos-riesgo">
            <h2>8. Personas que requieren precauciones adicionales</h2>

            <p>
              El uso de plantas medicinales puede representar riesgos mayores en
              determinados grupos.
            </p>

            <p>Se requiere orientación profesional especialmente en:</p>

            <ul>
              <li>Mujeres embarazadas.</li>
              <li>Mujeres en periodo de lactancia.</li>
              <li>Niñas, niños y adolescentes.</li>
              <li>Adultos mayores.</li>
              <li>Personas con alergias.</li>
              <li>Personas con enfermedades crónicas.</li>
              <li>Personas con problemas hepáticos o renales.</li>
              <li>Personas próximas a una cirugía.</li>
              <li>Personas que utilizan varios medicamentos.</li>
              <li>Personas con antecedentes de intoxicación.</li>
            </ul>

            <p>
              La información general de YOLIA no toma en cuenta automáticamente
              el historial médico particular de cada usuario.
            </p>
          </section>

          <section id="preparacion">
            <h2>9. Preparación, cantidades y formas de uso</h2>

            <p>
              YOLIA puede mostrar referencias sobre formas de uso tradicionales
              únicamente con fines documentales.
            </p>

            <p>
              Una preparación mencionada en la plataforma no debe considerarse
              una receta médica ni una dosis segura para todas las personas.
            </p>

            <p>El riesgo puede cambiar dependiendo de:</p>

            <ul>
              <li>La especie exacta.</li>
              <li>La parte utilizada.</li>
              <li>La cantidad empleada.</li>
              <li>La concentración.</li>
              <li>El tiempo de preparación.</li>
              <li>La combinación con otras plantas.</li>
              <li>La vía de aplicación.</li>
              <li>La frecuencia y duración del uso.</li>
              <li>La contaminación con pesticidas, hongos o bacterias.</li>
            </ul>

            <p>
              No prepares extractos concentrados ni combines varias plantas sin
              orientación especializada.
            </p>
          </section>

          <section id="informacion">
            <h2>10. Exactitud y actualización de la información</h2>

            <p>
              YOLIA procura utilizar fuentes académicas, científicas,
              institucionales y documentales consideradas confiables.
            </p>

            <p>
              Sin embargo, la información médica y botánica puede cambiar con
              nuevas investigaciones, regulaciones o actualizaciones en la
              clasificación de especies.
            </p>

            <p>Por ello:</p>

            <ul>
              <li>No se garantiza que toda la información esté siempre completa.</li>
              <li>No se garantiza que esté libre de errores.</li>
              <li>Los usos tradicionales no prueban necesariamente eficacia.</li>
              <li>
                Una referencia científica no significa que el uso sea apropiado
                para todas las personas.
              </li>
              <li>
                La ausencia de una advertencia no significa que una planta sea
                completamente segura.
              </li>
            </ul>

            <p>
              El usuario deberá revisar las fuentes, la fecha de actualización y
              las advertencias específicas de cada planta.
            </p>
          </section>

          <section id="profesionales">
            <h2>11. Consulta con profesionales de la salud</h2>

            <p>
              Antes de utilizar una planta con fines medicinales, consulta a un
              profesional capacitado que pueda evaluar:
            </p>

            <ul>
              <li>Tus síntomas.</li>
              <li>Tu historial médico.</li>
              <li>Los medicamentos que consumes.</li>
              <li>Posibles alergias.</li>
              <li>Riesgos por edad, embarazo o enfermedades.</li>
              <li>La identidad y seguridad de la planta.</li>
              <li>La necesidad de estudios o tratamientos adicionales.</li>
            </ul>

            <p>
              YOLIA no verifica las credenciales de todos los profesionales,
              investigadores, autores o sitios externos que puedan ser
              mencionados en una referencia.
            </p>
          </section>

          <section id="responsabilidad">
            <h2>12. Responsabilidad del usuario</h2>

            <p>
              El usuario es responsable de evaluar la información y solicitar
              asesoría profesional antes de tomar decisiones relacionadas con su
              salud.
            </p>

            <p>
              En la medida permitida por la legislación aplicable, YOLIA no será
              responsable por daños derivados de:
            </p>

            <ul>
              <li>La identificación incorrecta de una planta.</li>
              <li>El consumo de una especie tóxica.</li>
              <li>La preparación o aplicación inadecuada.</li>
              <li>El uso de una cantidad incorrecta.</li>
              <li>Una reacción alérgica o adversa.</li>
              <li>La combinación con medicamentos.</li>
              <li>La suspensión de un tratamiento médico.</li>
              <li>La demora en buscar atención profesional.</li>
              <li>El uso de información fuera de contexto.</li>
              <li>
                La omisión de advertencias o recomendaciones mostradas en la
                plataforma.
              </li>
            </ul>

            <div className="legal-warning">
              Este aviso no elimina los derechos que la legislación reconozca de
              manera obligatoria a los usuarios y consumidores.
            </div>
          </section>

          <section id="reportes">
            <h2>13. Reporte de información incorrecta</h2>

            <p>
              Si detectas información incorrecta, desactualizada, incompleta o
              potencialmente peligrosa, puedes reportarla para que sea revisada.
            </p>

            <p>Incluye, cuando sea posible:</p>

            <ul>
              <li>Nombre de la planta.</li>
              <li>Enlace o sección donde aparece la información.</li>
              <li>Descripción del posible error.</li>
              <li>Fuente confiable que respalde la corrección.</li>
              <li>Captura de pantalla, si resulta necesaria.</li>
            </ul>

            <p>
              El envío de un reporte no garantiza que la información sea
              modificada inmediatamente. El contenido deberá pasar por un
              proceso de revisión.
            </p>
          </section>

          <section id="contacto">
            <h2>14. Contacto</h2>

            <p>
              Para reportar contenido o enviar preguntas relacionadas con este
              aviso, puedes comunicarte mediante:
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

            <div className="legal-warning">
              Este correo no es un servicio médico ni un canal de emergencias.
              No envíes solicitudes de diagnóstico o atención urgente.
            </div>
          </section>

          <section className="legal-final-note">
            <h2>Recuerda</h2>

            <p>
              Antes de utilizar una planta medicinal, confirma correctamente su
              identidad y consulta a un profesional de la salud. Una planta
              natural también puede provocar intoxicaciones, interacciones,
              alergias y otros efectos graves.
            </p>
          </section>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link to="/terminos" className="legal-secondary-button">
              Términos y condiciones
            </Link>

            <Link to="/privacidad" className="legal-secondary-button">
              Aviso de privacidad
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}