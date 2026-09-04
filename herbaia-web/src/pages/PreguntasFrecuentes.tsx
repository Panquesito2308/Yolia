import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/legal.css";

const CONTACT_EMAIL = "yolia.appof@gmail.com";

type Pregunta = {
  pregunta: string;
  respuesta: React.ReactNode;
};

const categorias = [
  {
    titulo: "Información general",
    preguntas: [
      {
        pregunta: "¿Qué es YOLIA?",
        respuesta: (
          <p>
            YOLIA es una plataforma web y móvil para consultar información
            sobre plantas medicinales, guardar plantas favoritas y utilizar una
            herramienta de identificación aproximada mediante inteligencia
            artificial.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA es una aplicación médica?",
        respuesta: (
          <p>
            No. YOLIA es una plataforma informativa, educativa y tecnológica.
            No brinda diagnósticos, recetas, tratamientos ni consultas médicas.
          </p>
        ),
      },
      {
        pregunta: "¿La información de YOLIA es confiable?",
        respuesta: (
          <>
            <p>
              YOLIA procura utilizar fuentes científicas, académicas e
              institucionales consideradas confiables.
            </p>

            <p>
              Sin embargo, la información puede cambiar con nuevas
              investigaciones y debe verificarse antes de tomar decisiones
              relacionadas con la salud.
            </p>
          </>
        ),
      },
      {
        pregunta: "¿Puedo usar YOLIA sin crear una cuenta?",
        respuesta: (
          <p>
            Algunas secciones públicas, como el catálogo, las categorías y la
            información general, pueden consultarse sin una cuenta. Para usar
            favoritos, historial, perfil y determinadas funciones será
            necesario iniciar sesión.
          </p>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Escaneo e inteligencia artificial",
    preguntas: [
      {
        pregunta: "¿Cómo funciona el escaneo de plantas?",
        respuesta: (
          <p>
            El usuario toma o selecciona una fotografía. El sistema analiza las
            características visibles y las compara con las clases aprendidas
            por el modelo de inteligencia artificial para mostrar un resultado
            probable.
          </p>
        ),
      },
      {
        pregunta: "¿La inteligencia artificial siempre identifica correctamente?",
        respuesta: (
          <>
            <p>
              No. El resultado es una estimación y puede ser incorrecto.
            </p>

            <p>
              La precisión puede verse afectada por la iluminación, el enfoque,
              el ángulo, el estado de la planta, la calidad de la fotografía y
              la similitud entre especies.
            </p>
          </>
        ),
      },
      {
        pregunta: "¿Qué debo hacer para obtener un mejor resultado?",
        respuesta: (
          <ul>
            <li>Utiliza buena iluminación.</li>
            <li>Evita fotografías borrosas.</li>
            <li>Coloca una sola planta en la imagen.</li>
            <li>Procura que la hoja, flor o tallo sean visibles.</li>
            <li>Usa un fondo sencillo.</li>
            <li>Evita incluir personas u objetos innecesarios.</li>
          </ul>
        ),
      },
      {
        pregunta: "¿Puedo consumir una planta basándome en el resultado?",
        respuesta: (
          <>
            <p>
              No se recomienda consumir una planta únicamente porque YOLIA haya
              mostrado una coincidencia.
            </p>

            <p>
              Antes de utilizarla, debes confirmar su identidad y consultar a un
              profesional de la salud o especialista competente.
            </p>
          </>
        ),
      },
      {
        pregunta: "¿Qué pasa si la planta no está registrada?",
        respuesta: (
          <p>
            El sistema podría no mostrar resultados, mostrar una coincidencia
            con baja confianza o confundirla con una especie similar. Esto no
            significa que la planta sea segura o medicinal.
          </p>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Fotografías y privacidad",
    preguntas: [
      {
        pregunta: "¿Mi fotografía de perfil será pública?",
        respuesta: (
          <p>
            No se publicará fuera de YOLIA. Se utilizará únicamente para
            representar visualmente tu cuenta en los espacios correspondientes
            de la plataforma.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA utiliza mi foto de perfil para entrenar la IA?",
        respuesta: (
          <p>
            No. Las fotografías de perfil no se utilizan para entrenar modelos
            de inteligencia artificial, reconocimiento facial, publicidad ni
            análisis biométrico.
          </p>
        ),
      },
      {
        pregunta: "¿Las fotos de plantas serán visibles para otros usuarios?",
        respuesta: (
          <p>
            No. Las fotografías utilizadas para el escaneo no se mostrarán
            públicamente ni aparecerán en perfiles de otros usuarios.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA puede usar mis fotos de plantas para entrenar la IA?",
        respuesta: (
          <p>
            Solo podría hacerlo si previamente solicita una autorización
            específica y opcional. Las fotografías no deben utilizarse para
            entrenamiento sin el consentimiento correspondiente.
          </p>
        ),
      },
      {
        pregunta: "¿Qué debo evitar mostrar en las fotografías?",
        respuesta: (
          <ul>
            <li>Rostros de personas.</li>
            <li>Documentos personales.</li>
            <li>Domicilios.</li>
            <li>Placas de vehículos.</li>
            <li>Datos bancarios.</li>
            <li>Otra información privada o confidencial.</li>
          </ul>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Cuenta y seguridad",
    preguntas: [
      {
        pregunta: "¿Cómo puedo crear una cuenta?",
        respuesta: (
          <p>
            Puedes registrarte desde la opción correspondiente proporcionando
            los datos solicitados o utilizando Google, cuando dicha opción se
            encuentre disponible.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA conoce mi contraseña de Google?",
        respuesta: (
          <p>
            No. Cuando utilizas Google Sign-In, la autenticación es realizada
            por Google. YOLIA no recibe ni almacena la contraseña de tu cuenta
            de Google.
          </p>
        ),
      },
      {
        pregunta: "¿Qué hago si olvidé mi contraseña?",
        respuesta: (
          <p>
            Utiliza la opción “Olvidé mi contraseña” en la página de inicio de
            sesión. Recibirás las instrucciones de recuperación en el correo
            asociado a tu cuenta.
          </p>
        ),
      },
      {
        pregunta: "¿Cómo puedo cambiar mi información?",
        respuesta: (
          <p>
            Puedes modificar los datos permitidos desde la sección de perfil.
            Algunos cambios podrían requerir una nueva verificación.
          </p>
        ),
      },
      {
        pregunta: "¿Cómo puedo eliminar mi cuenta?",
        respuesta: (
          <>
            <p>
              Podrás solicitar la eliminación desde las opciones disponibles en
              tu perfil o escribiendo a:
            </p>

            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </>
        ),
      },
      {
        pregunta: "¿Qué hago si alguien accedió a mi cuenta?",
        respuesta: (
          <>
            <p>
              Cambia tu contraseña inmediatamente, cierra las sesiones abiertas
              y contacta al soporte de YOLIA.
            </p>

            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Premium, pagos y Stripe",
    preguntas: [
      {
        pregunta: "¿YOLIA tiene una versión gratuita?",
        respuesta: (
          <p>
            Sí. YOLIA puede ofrecer funciones gratuitas y un plan Premium con
            herramientas, límites o beneficios adicionales.
          </p>
        ),
      },
      {
        pregunta: "¿Qué incluye YOLIA Premium?",
        respuesta: (
          <p>
            Los beneficios exactos se mostrarán en la página de planes antes de
            realizar el pago. Pueden incluir más escaneos, menos limitaciones,
            historial ampliado y otras funciones adicionales.
          </p>
        ),
      },
      {
        pregunta: "¿Quién procesa los pagos?",
        respuesta: (
          <p>
            Los pagos y suscripciones son procesados directamente mediante
            Stripe, proveedor especializado en pagos electrónicos.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA guarda los datos de mi tarjeta?",
        respuesta: (
          <p>
            YOLIA no almacena directamente el número completo de la tarjeta, el
            código CVV, el NIP ni las credenciales bancarias. Estos datos son
            procesados mediante la infraestructura de Stripe.
          </p>
        ),
      },
      {
        pregunta: "¿Qué información recibe YOLIA del pago?",
        respuesta: (
          <p>
            YOLIA puede recibir información limitada, como la confirmación del
            pago, identificador de la operación, estado de la suscripción,
            importe, moneda y datos generales necesarios para administrar el
            servicio.
          </p>
        ),
      },
      {
        pregunta: "¿Qué sucede si Stripe rechaza mi pago?",
        respuesta: (
          <p>
            La suscripción no se activará hasta recibir una confirmación válida.
            Revisa los datos introducidos o consulta con tu banco antes de
            intentar nuevamente.
          </p>
        ),
      },
      {
        pregunta: "¿Cómo puedo cancelar mi suscripción?",
        respuesta: (
          <p>
            La cancelación podrá gestionarse desde las opciones habilitadas en
            la cuenta o mediante soporte. Cancelar evita cobros futuros, pero no
            necesariamente elimina el periodo ya pagado.
          </p>
        ),
      },
      {
        pregunta: "¿Eliminar la aplicación cancela mi suscripción?",
        respuesta: (
          <p>
            No necesariamente. Eliminar la aplicación o dejar de usar YOLIA no
            equivale a cancelar una suscripción activa.
          </p>
        ),
      },
      {
        pregunta: "¿Puedo solicitar un reembolso?",
        respuesta: (
          <>
            <p>
              Las solicitudes se revisan conforme a la Política de Reembolsos,
              el tipo de operación y los derechos aplicables al consumidor.
            </p>

            <Link to="/reembolsos">Consultar Política de Reembolsos</Link>
          </>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Plantas medicinales y salud",
    preguntas: [
      {
        pregunta: "¿Una planta natural siempre es segura?",
        respuesta: (
          <p>
            No. Una planta puede causar alergias, intoxicaciones, efectos
            secundarios o interacciones con medicamentos.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA indica dosis o tratamientos?",
        respuesta: (
          <p>
            YOLIA no proporciona dosis médicas personalizadas ni prescribe
            tratamientos. Cualquier información tradicional o documental debe
            verificarse con un profesional.
          </p>
        ),
      },
      {
        pregunta: "¿Puedo reemplazar un medicamento con una planta?",
        respuesta: (
          <p>
            No debes suspender, reducir o reemplazar un medicamento recetado sin
            autorización del profesional que supervisa tu tratamiento.
          </p>
        ),
      },
      {
        pregunta: "¿Puedo utilizar plantas durante el embarazo?",
        respuesta: (
          <p>
            Algunas plantas pueden ser peligrosas durante el embarazo o la
            lactancia. Consulta siempre a un profesional antes de consumirlas o
            aplicarlas.
          </p>
        ),
      },
      {
        pregunta: "¿Qué hago si presento una reacción adversa?",
        respuesta: (
          <p>
            Suspende el uso de la planta y busca atención médica. Ante
            dificultad para respirar, pérdida del conocimiento, convulsiones,
            intoxicación o síntomas graves, solicita atención de emergencia.
          </p>
        ),
      },
      {
        pregunta: "¿YOLIA atiende emergencias médicas?",
        respuesta: (
          <p>
            No. YOLIA no es un servicio de emergencias ni un canal para recibir
            diagnósticos médicos.
          </p>
        ),
      },
    ] as Pregunta[],
  },
  {
    titulo: "Soporte y funcionamiento",
    preguntas: [
      {
        pregunta: "¿Qué hago si una página no carga?",
        respuesta: (
          <ul>
            <li>Comprueba tu conexión a Internet.</li>
            <li>Actualiza la página.</li>
            <li>Cierra sesión y vuelve a ingresar.</li>
            <li>Elimina la caché del navegador.</li>
            <li>Prueba desde otro navegador o dispositivo.</li>
          </ul>
        ),
      },
      {
        pregunta: "¿Cómo reporto información incorrecta de una planta?",
        respuesta: (
          <>
            <p>
              Envía el nombre de la planta, la sección afectada, una descripción
              del error y una fuente confiable que respalde la corrección.
            </p>

            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </>
        ),
      },
      {
        pregunta: "¿Cómo contacto al equipo de YOLIA?",
        respuesta: (
          <>
            <p>Puedes escribir al correo oficial:</p>

            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </>
        ),
      },
      {
        pregunta: "¿El soporte de YOLIA brinda consultas médicas?",
        respuesta: (
          <p>
            No. El soporte atiende problemas de cuenta, funcionamiento,
            privacidad, pagos y contenido de la plataforma, pero no diagnósticos
            ni emergencias médicas.
          </p>
        ),
      },
    ] as Pregunta[],
  },
];

export default function PreguntasFrecuentes() {
  const [preguntaAbierta, setPreguntaAbierta] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const alternarPregunta = (id: string) => {
    setPreguntaAbierta((actual) => (actual === id ? null : id));
  };

  const textoBusqueda = busqueda.trim().toLowerCase();

  const categoriasFiltradas = categorias
    .map((categoria) => ({
      ...categoria,
      preguntas: categoria.preguntas.filter((pregunta) =>
        pregunta.pregunta.toLowerCase().includes(textoBusqueda),
      ),
    }))
    .filter((categoria) => categoria.preguntas.length > 0);

  return (
    <main className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-badge">Centro de ayuda</span>

          <h1>Preguntas Frecuentes</h1>

          <p>
            Encuentra respuestas sobre el uso de YOLIA, inteligencia artificial,
            privacidad, cuentas, pagos y plantas medicinales.
          </p>

          <span className="legal-date">
            Última actualización: 6 de agosto de 2026
          </span>
        </div>
      </header>

      <div className="legal-layout">
        <aside className="legal-index">
          <h2>Categorías</h2>

          <nav aria-label="Categorías de preguntas frecuentes">
            <a href="#informacion-general">Información general</a>
            <a href="#escaneo-e-inteligencia-artificial">
              Escaneo e inteligencia artificial
            </a>
            <a href="#fotografias-y-privacidad">Fotografías y privacidad</a>
            <a href="#cuenta-y-seguridad">Cuenta y seguridad</a>
            <a href="#premium-pagos-y-stripe">Premium, pagos y Stripe</a>
            <a href="#plantas-medicinales-y-salud">
              Plantas medicinales y salud
            </a>
            <a href="#soporte-y-funcionamiento">
              Soporte y funcionamiento
            </a>
          </nav>
        </aside>

        <article className="legal-content">
          <section className="legal-introduction">
            <p>
              En esta sección encontrarás respuestas a las dudas más comunes
              sobre <strong>YOLIA</strong>.
            </p>

            <p>
              Si no encuentras la información que necesitas, puedes escribirnos
              a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          </section>

          <section className="faq-search-section">
            <label htmlFor="faq-search">
              <strong>Buscar una pregunta</strong>
            </label>

            <input
              id="faq-search"
              className="faq-search-input"
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Ejemplo: pagos, fotos, escaneo..."
            />
          </section>

          {categoriasFiltradas.length > 0 ? (
            categoriasFiltradas.map((categoria) => {
              const categoriaId = categoria.titulo
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "");

              return (
                <section key={categoria.titulo} id={categoriaId}>
                  <h2>{categoria.titulo}</h2>

                  <div className="faq-list">
                    {categoria.preguntas.map((item, index) => {
                      const preguntaId = `${categoriaId}-${index}`;
                      const estaAbierta = preguntaAbierta === preguntaId;

                      return (
                        <article className="faq-item" key={preguntaId}>
                          <button
                            type="button"
                            className="faq-question"
                            onClick={() => alternarPregunta(preguntaId)}
                            aria-expanded={estaAbierta}
                            aria-controls={`respuesta-${preguntaId}`}
                          >
                            <span>{item.pregunta}</span>

                            <span
                              className={`faq-icon ${
                                estaAbierta ? "faq-icon-open" : ""
                              }`}
                              aria-hidden="true"
                            >
                              +
                            </span>
                          </button>

                          {estaAbierta && (
                            <div
                              id={`respuesta-${preguntaId}`}
                              className="faq-answer"
                            >
                              {item.respuesta}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })
          ) : (
            <section className="faq-empty">
              <h2>No encontramos resultados</h2>

              <p>
                Prueba con términos como “Stripe”, “contraseña”, “fotografías”,
                “escaneo” o “reembolso”.
              </p>

              <button
                type="button"
                className="legal-secondary-button"
                onClick={() => setBusqueda("")}
              >
                Limpiar búsqueda
              </button>
            </section>
          )}

          <section className="legal-final-note">
            <h2>¿Necesitas más ayuda?</h2>

            <p>
              Escríbenos indicando tu correo registrado y una descripción clara
              del problema. No incluyas contraseñas, códigos bancarios ni datos
              completos de tarjetas.
            </p>
          </section>

          <div className="legal-contact-card">
            <span aria-hidden="true">✉️</span>

            <div>
              <strong>Correo de contacto</strong>

              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </div>
          </div>

          <div className="legal-actions">
            <Link to="/" className="legal-primary-button">
              Volver al inicio
            </Link>

            <Link to="/contacto" className="legal-secondary-button">
              Contacto y soporte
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