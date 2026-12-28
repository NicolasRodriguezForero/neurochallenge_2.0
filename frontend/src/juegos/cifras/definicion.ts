import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "cifras",
  familia: "memoria",
  orden: 8,
  nombre: { es: "Cifras", en: "Digits" },
  gancho: {
    es: "¿Cuántas cifras te caben?",
    en: "How many digits fit?",
  },
  accion: {
    es: "Recuerda el número y escríbelo. Crece en cada nivel.",
    en: "Remember the number and type it. It grows each level.",
  },
  pasos: [
    { es: "Aparece un número por un momento.", en: "A number shows up for a moment." },
    { es: "Cuando desaparezca, escríbelo con el teclado de la pantalla.", en: "When it's gone, type it on the on-screen keypad." },
    { es: "Cada vez que aciertas, el número es más largo.", en: "Each time you get it right, the number gets longer." },
  ],
  termina: { es: "Termina cuando fallas dos veces.", en: "It ends when you miss twice." },
  unidad: { es: "cifras", en: "digits" },
  menorEsMejor: false,
  escala: [2, 11],
  limites: [0, 40],
  duracionMinima: 1500,
  diaria: true,
  sala: true,
  variantes: ["doble"],
  version: 1,
};

export default definicion;
