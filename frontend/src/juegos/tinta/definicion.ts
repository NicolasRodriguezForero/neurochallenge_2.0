import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "tinta",
  familia: "atencion",
  orden: 10,
  nombre: { es: "Tinta", en: "Ink" },
  gancho: {
    es: "Di el color, no la palabra",
    en: "Say the color, not the word",
  },
  accion: {
    es: "Elige el color de la tinta, no lo que dice la palabra.",
    en: "Pick the ink color, not what the word says.",
  },
  pasos: [
    { es: "Aparece el nombre de un color, pintado de otro color.", en: "The name of a color appears, painted in another color." },
    { es: "No hagas caso a la palabra: fíjate en su color.", en: "Ignore the word: look at its color." },
    { es: "Toca el botón con ese color.", en: "Tap the button with that color." },
  ],
  termina: { es: "Dura 30 segundos. Cada error te quita uno.", en: "It lasts 30 seconds. Each mistake costs you one." },
  unidad: { es: "aciertos", en: "correct" },
  menorEsMejor: false,
  escala: [4, 32],
  limites: [0, 120],
  duracionMinima: 29000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
