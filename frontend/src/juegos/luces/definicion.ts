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
