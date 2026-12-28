import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "luces",
  familia: "estrategia",
  orden: 21,
  nombre: { es: "Luces", en: "Lights" },
  gancho: {
    es: "Apágalas todas",
    en: "Turn them all off",
  },
  accion: {
    es: "Cada toque cambia la casilla y sus vecinas.",
    en: "Each tap flips the tile and its neighbors.",
  },
  pasos: [
    { es: "Hay luces encendidas y tienes que apagarlas todas.", en: "Some lights are on and you have to turn them all off." },
    { es: "Al tocar una, cambian esa y las de al lado.", en: "Tapping one changes it and the ones next to it." },
    { es: "Hazlo con los menos toques posibles.", en: "Do it with as few taps as you can." },
  ],
  termina: { es: "Termina después de tres tableros.", en: "It ends after three boards." },
  unidad: { es: "toques", en: "taps" },
  menorEsMejor: true,
  escala: [45, 12],
  limites: [12, 999],
  duracionMinima: 2000,
  diaria: true,
  sala: true,
  variantes: ["espejo"],
  version: 1,
};

export default definicion;
