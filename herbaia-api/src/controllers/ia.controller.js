
const ROBOFLOW_URL =
  "https://serverless.roboflow.com/salvadors-workspace-iuayp/workflows/yolia-vyolia-6vbmm-4-rfdetr-small-t1-logic";

async function identificarPlanta(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        mensaje: "Debes enviar una fotografía en el campo imagen",
      });
    }

    const apiKey = process.env.ROBOFLOW_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        ok: false,
        mensaje: "Roboflow no está configurado en el servidor",
      });
    }

    const base64 = req.file.buffer.toString("base64");

    const respuesta = await fetch(ROBOFLOW_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        inputs: {
          image: {
            type: "base64",
            value: base64,
          },
        },
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!respuesta.ok) {
  const detalleError = await respuesta.text();

  console.error("Error HTTP de Roboflow:", respuesta.status);
  console.error("Detalle de Roboflow:", detalleError);

  return res.status(502).json({
    ok: false,
    mensaje: "No se pudo consultar el modelo de IA",
    codigo: respuesta.status,
  });
}

    
const resultado = await respuesta.json();

const predicciones =
  resultado.outputs?.[0]?.predictions?.predictions || [];

if (predicciones.length === 0) {
  return res.status(200).json({
    ok: true,
    identificada: false,
    mensaje: "No se identificó ninguna planta",
  });
}

// Seleccionar la predicción con mayor confianza
const mejorPrediccion = predicciones.reduce((mejor, actual) =>
  actual.confidence > mejor.confidence ? actual : mejor
);

return res.status(200).json({
  ok: true,
  identificada: true,
  planta: mejorPrediccion.class,
  confianza: Number(
    (mejorPrediccion.confidence * 100).toFixed(2)
  ),
});

  } catch (error) {
    console.error("Error al identificar planta:", error);

    return res.status(500).json({
      ok: false,
      mensaje: "Ocurrió un error al identificar la planta",
    });
  }
}

module.exports = { identificarPlanta };
