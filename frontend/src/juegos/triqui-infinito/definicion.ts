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
