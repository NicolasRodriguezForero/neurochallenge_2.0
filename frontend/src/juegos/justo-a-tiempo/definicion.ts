import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "justo-a-tiempo",
  familia: "reflejos",
  orden: 3,
  nombre: { es: "Justo a tiempo", en: "Right on time" },
  gancho: {
    es: "Detén el anillo sobre la marca",
    en: "Stop the ring on the mark",
  },
  accion: {
    es: "Toca cuando el anillo coincida con el círculo.",
    en: "Tap when the ring meets the circle.",
  },
  unidad: { es: "ms", en: "ms" },
  menorEsMejor: true,
  escala: [250, 20],
  limites: [0, 1500],
  duracionMinima: 2500,
  diaria: true,
  sala: true,
  variantes: ["doble"],
  version: 1,
};

export default definicion;
