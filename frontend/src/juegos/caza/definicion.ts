import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "caza",
  familia: "atencion",
  orden: 12,
  nombre: { es: "Caza", en: "Hunt" },
  gancho: {
    es: "Del 1 al 25, sin perderte",
    en: "From 1 to 25 without getting lost",
  },
  accion: {
    es: "Toca los números en orden, lo más rápido que puedas.",
    en: "Tap the numbers in order, as fast as you can.",
  },
  pasos: [
    { es: "Los números del 1 al 25 están revueltos.", en: "The numbers from 1 to 25 are shuffled." },
    { es: "Tócalos en orden: 1, 2, 3...", en: "Tap them in order: 1, 2, 3..." },
  ],
  termina: { es: "Termina cuando tocas el 25.", en: "It ends when you tap 25." },
  unidad: { es: "s", en: "s" },
  menorEsMejor: true,
  escala: [60000, 18000],
  limites: [4000, 600000],
  duracionMinima: 4000,
  diaria: true,
  sala: true,
  variantes: ["oscuras"],
  version: 1,
};

export default definicion;
