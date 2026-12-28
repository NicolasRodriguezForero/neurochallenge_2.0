import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "triqui",
  familia: "estrategia",
  orden: 18,
  nombre: { es: "Triqui", en: "Tic-tac-toe" },
  gancho: {
    es: "Gana hasta que la máquina aprenda",
    en: "Win until the machine learns",
  },
  accion: {
    es: "Cada victoria la hace más lista. Termina cuando pierdes.",
    en: "Each win makes it smarter. It ends when you lose.",
  },
  pasos: [
    { es: "Pon tus X y haz una línea de tres antes que la máquina.", en: "Place your X's and make a line of three before the machine." },
    { es: "Cada vez que ganas, la máquina juega mejor.", en: "Every time you win, the machine plays better." },
  ],
  termina: { es: "Termina cuando pierdes o empatas tres veces seguidas.", en: "It ends when you lose or draw three times in a row." },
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
