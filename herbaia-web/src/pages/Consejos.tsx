import "../styles/informativas.css";

const consejos = [
  {
    titulo: "Identifica correctamente la planta",
    texto:
      "Antes de usar cualquier planta medicinal, asegúrate de reconocerla correctamente y no confundirla con otras especies.",
  },
  {
    titulo: "Consulta la forma de preparación",
    texto:
      "Cada planta puede tener una preparación distinta, por lo que es importante revisar cómo se utiliza tradicionalmente.",
  },
  {
    titulo: "Respeta advertencias y contraindicaciones",
    texto:
      "Aunque sean plantas medicinales, no todas son adecuadas para todas las personas. Las advertencias deben revisarse siempre.",
  },
  {
    titulo: "Evita excesos",
    texto:
      "El uso excesivo de ciertas plantas puede causar efectos no deseados. La información debe consultarse con responsabilidad.",
  },
  {
    titulo: "No sustituye atención médica",
    texto:
      "La información mostrada es de consulta y apoyo. No sustituye diagnóstico, tratamiento ni supervisión profesional.",
  },
  {
    titulo: "Verifica alergias o sensibilidad",
    texto:
      "Si existe antecedente de alergias o sensibilidad, es importante tener precaución antes de consumir o aplicar una planta.",
  },
];

export default function Consejos() {
  return (
    <main className="info-page">
      <section className="info-hero consejos-hero">
        <div className="info-container">
          <span className="info-badge">Uso responsable</span>
          <h1 className="info-title">Consejos y recomendaciones</h1>
          <p className="info-subtitle">
            Algunas consideraciones importantes para consultar y utilizar
            información sobre plantas medicinales de manera más responsable.
          </p>
        </div>
      </section>

      <section className="info-section">
        <div className="info-container">
          <div className="consejos-grid">
            {consejos.map((consejo) => (
              <article key={consejo.titulo} className="info-card consejo-card">
                <h2>{consejo.titulo}</h2>
                <p>{consejo.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="info-highlight-section">
        <div className="info-container">
          <div className="warning-box">
            <h2>⚠️ Aviso importante</h2>
            <p>
              HerbaIA funciona como una plataforma de consulta informativa.
              Cualquier uso de plantas medicinales debe realizarse con criterio,
              precaución y, cuando sea necesario, acompañamiento profesional.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}