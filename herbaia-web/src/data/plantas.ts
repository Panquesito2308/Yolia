import manzanilla from "../assets/plantas/manzanilla.jpg";
import hierbabuena from "../assets/plantas/hierbabuena.jpg";
import sabila from "../assets/plantas/sabila.jpg";

export const plantas = [
  {
    id: 1,
    nombre: "Manzanilla",
    nombre_cientifico: "Matricaria chamomilla",
    uso: "Ayuda tradicionalmente en la digestión y la relajación.",
    categoria: "Calmante",
    descripcion:
      "La manzanilla es una planta medicinal ampliamente conocida por su uso tradicional en infusiones. Suele asociarse con momentos de descanso y bienestar digestivo.",
    preparacion: [
      "Hervir una taza de agua.",
      "Agregar flores de manzanilla.",
      "Dejar reposar unos minutos.",
      "Colar antes de beber."
    ],
    parte_utilizada: "Flores",
    forma_uso: "Infusión",
    advertencias:
      "No sustituye atención médica profesional. Deben revisarse alergias, sensibilidad y consumo responsable.",
    imagen: manzanilla,
  },
  {
    id: 2,
    nombre: "Hierbabuena",
    nombre_cientifico: "Mentha × piperita",
    uso: "Se utiliza comúnmente para malestares estomacales.",
    categoria: "Digestiva",
    descripcion:
      "La hierbabuena es una planta aromática muy usada de forma tradicional en preparaciones herbales, especialmente en infusiones.",
    preparacion: [
      "Hervir una taza de agua.",
      "Agregar hojas limpias.",
      "Dejar reposar unos minutos.",
      "Colar antes de consumir."
    ],
    parte_utilizada: "Hojas",
    forma_uso: "Infusión",
    advertencias:
      "Consumir con moderación y revisar compatibilidad según cada persona.",
    imagen: hierbabuena,
  },
  {
    id: 3,
    nombre: "Sábila",
    nombre_cientifico: "Aloe vera",
    uso: "Es conocida por su uso en el cuidado de la piel.",
    categoria: "Cicatrizante",
    descripcion:
      "La sábila es una planta suculenta conocida por el uso tradicional de su gel en aplicaciones externas.",
    preparacion: [
      "Lavar bien la hoja.",
      "Abrirla con cuidado.",
      "Extraer el gel interior.",
      "Aplicar según el uso tradicional correspondiente."
    ],
    parte_utilizada: "Gel de la hoja",
    forma_uso: "Uso externo",
    advertencias:
      "Usar con precaución y revisar sensibilidad en piel antes de su aplicación.",
    imagen: sabila,
  },
];