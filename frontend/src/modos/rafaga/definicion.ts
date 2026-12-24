import type { Texto } from "@/motor/idioma";

/** Ráfaga no es un juego del catálogo, pero se mide, guarda y compara igual. */
const rafaga = {
  slug: "rafaga",
  nombre: { es: "Ráfaga", en: "Rush" } as Texto,
  unidad: { es: "seguidos", en: "in a row" } as Texto,
  menorEsMejor: false,
  escala: [0, 40] as [number, number],
  limites: [0, 1000] as [number, number],
  duracionMinima: 1500,
};

export default rafaga;
