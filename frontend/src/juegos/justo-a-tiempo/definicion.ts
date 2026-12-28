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
  pasos: [
    { es: "Un anillo grande se va encogiendo.", en: "A big ring keeps shrinking." },
    { es: "Toca justo cuando quede encima del círculo fijo.", en: "Tap right when it sits on the fixed circle." },
  ],
  termina: { es: "Termina después de cinco anillos.", en: "It ends after five rings." },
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
