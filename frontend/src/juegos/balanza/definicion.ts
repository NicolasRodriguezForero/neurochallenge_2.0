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
