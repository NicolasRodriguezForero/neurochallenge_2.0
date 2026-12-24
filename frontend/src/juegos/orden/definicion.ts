import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "orden",
  familia: "memoria",
  orden: 7,
  nombre: { es: "Orden", en: "Order" },
  gancho: {
    es: "Toca el 1 y los demás se esconden",
    en: "Tap 1 and the rest hide",
  },
  accion: {
    es: "Recuerda dónde está cada número y tócalos en orden.",
    en: "Remember where each number is and tap them in order.",
  },
  unidad: { es: "números", en: "numbers" },
  menorEsMejor: false,
  escala: [3, 11],
  limites: [0, 30],
  duracionMinima: 800,
  diaria: true,
  sala: true,
  variantes: ["espejo", "oscuras"],
  version: 1,
};

export default definicion;
