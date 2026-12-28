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
  pasos: [
    { es: "Mira dónde está cada número, sin prisa.", en: "See where each number is. Take your time." },
    { es: "Toca el 1: los demás se tapan.", en: "Tap the 1: the others get covered." },
    { es: "Toca los tapados en orden: 2, 3, 4...", en: "Tap the covered ones in order: 2, 3, 4..." },
  ],
  termina: { es: "Termina cuando fallas dos veces.", en: "It ends when you miss twice." },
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
