import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "reaccion",
  familia: "reflejos",
  orden: 1,
  nombre: { es: "Reacción", en: "Reaction" },
  gancho: {
    es: "¿Qué tan rápido reaccionas?",
    en: "How fast do you react?",
  },
  accion: {
    es: "Toca apenas cambie el color.",
    en: "Tap the moment the color changes.",
  },
  unidad: { es: "ms", en: "ms" },
  menorEsMejor: true,
  escala: [500, 180],
  limites: [100, 3000],
  duracionMinima: 3000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
