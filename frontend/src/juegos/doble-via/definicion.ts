import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "doble-via",
  familia: "reflejos",
  orden: 4,
  nombre: { es: "Doble vía", en: "Two way" },
  gancho: {
    es: "La flecha a veces miente",
    en: "Sometimes the arrow lies",
  },
  accion: {
    es: "Flecha llena: su lado. Flecha hueca: el contrario.",
    en: "Solid arrow: its side. Hollow arrow: the other side.",
  },
  pasos: [
    { es: "Mira la flecha: puede estar llena o hueca.", en: "Look at the arrow: it can be solid or hollow." },
    { es: "Si está llena, toca el lado hacia donde apunta.", en: "If it's solid, tap the side it points to." },
    { es: "Si está hueca, toca el lado contrario.", en: "If it's hollow, tap the opposite side." },
  ],
  termina: { es: "Dura 30 segundos. Cada error te quita uno.", en: "It lasts 30 seconds. Each mistake costs you one." },
  unidad: { es: "aciertos", en: "correct" },
  menorEsMejor: false,
  escala: [5, 40],
  limites: [0, 150],
  duracionMinima: 29000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
