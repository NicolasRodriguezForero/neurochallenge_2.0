import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "triqui-infinito",
  familia: "estrategia",
  orden: 19,
  nombre: { es: "Triqui infinito", en: "Endless tic-tac-toe" },
  gancho: {
    es: "Solo te quedan tres fichas",
    en: "You only get three pieces",
  },
  accion: {
    es: "Al poner la cuarta ficha, la más vieja desaparece.",
    en: "Place a fourth piece and your oldest one vanishes.",
  },
  pasos: [
    { es: "Haz una línea de tres con tus X.", en: "Make a line of three with your X's." },
    { es: "Solo puedes tener tres fichas en la mesa.", en: "You can only have three pieces on the board." },
    { es: "Al poner otra, desaparece la más vieja: es la que titila.", en: "When you place another, the oldest one goes: it's the one fading." },
  ],
  termina: { es: "Termina cuando pierdes.", en: "It ends when you lose." },
  unidad: { es: "victorias", en: "wins" },
  menorEsMejor: false,
  escala: [0, 6],
  limites: [0, 60],
  duracionMinima: 1000,
  diaria: false,
  sala: false,
  variantes: [],
  version: 1,
};

export default definicion;
