import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "falsa-alarma",
  familia: "reflejos",
  orden: 2,
  nombre: { es: "Falsa alarma", en: "False alarm" },
  gancho: {
    es: "Toca el círculo. Solo el círculo.",
    en: "Tap the circle. Only the circle.",
  },
  accion: {
    es: "Toca con el círculo y contente con el cuadrado.",
    en: "Tap on circles, hold back on squares.",
  },
  unidad: { es: "ms", en: "ms" },
  menorEsMejor: true,
  escala: [700, 300],
  limites: [150, 2500],
  duracionMinima: 7000,
  diaria: true,
  sala: true,
  variantes: ["doble"],
  version: 1,
};

export default definicion;
