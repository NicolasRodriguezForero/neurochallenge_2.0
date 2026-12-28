import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "balanza",
  familia: "estrategia",
  orden: 22,
  nombre: { es: "Balanza", en: "Scale" },
  gancho: {
    es: "¿Cuál lado pesa más?",
    en: "Which side is heavier?",
  },
  accion: {
    es: "Suma las figuras y toca el lado que pesa más.",
    en: "Add up the shapes and tap the heavier side.",
  },
  pasos: [
    { es: "Arriba ves cuánto vale cada figura.", en: "At the top you see what each shape is worth." },
    { es: "Suma las figuras de cada lado.", en: "Add up the shapes on each side." },
    { es: "Toca el lado que pesa más.", en: "Tap the heavier side." },
  ],
  termina: { es: "Dura 30 segundos. Cada error te quita uno.", en: "It lasts 30 seconds. Each mistake costs you one." },
  unidad: { es: "aciertos", en: "correct" },
  menorEsMejor: false,
  escala: [3, 22],
  limites: [0, 100],
  duracionMinima: 29000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
