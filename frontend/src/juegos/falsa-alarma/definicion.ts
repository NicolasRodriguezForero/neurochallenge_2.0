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
    es: "Toca si sale un círculo. Si sale un cuadrado, no toques.",
    en: "Tap on circles, hold back on squares.",
  },
  pasos: [
    { es: "Si aparece un círculo, toca rápido.", en: "If a circle appears, tap fast." },
    { es: "Si aparece un cuadrado, no toques nada.", en: "If a square appears, don't tap." },
    { es: "Los errores empeoran tu tiempo.", en: "Mistakes make your time worse." },
  ],
  termina: { es: "Termina cuando pasan todas las figuras.", en: "It ends when all the shapes have passed." },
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
