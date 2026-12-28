import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "eco",
  familia: "memoria",
  orden: 9,
  nombre: { es: "Eco", en: "Echo" },
  gancho: {
    es: "¿Esta figura salió hace dos?",
    en: "Was this shape here two ago?",
  },
  accion: {
    es: "Toca si la figura es la misma que salió dos turnos antes.",
    en: "Call it when the shape matches the one two steps back.",
  },
  pasos: [
    { es: "Las figuras pasan de a una.", en: "Shapes go by one at a time." },
    { es: "Compara cada una con la que salió dos turnos antes.", en: "Compare each one with the shape from two turns before." },
    { es: "Si son iguales, toca el botón. Si no, no hagas nada.", en: "If they match, tap the button. If not, do nothing." },
  ],
  termina: { es: "Termina cuando pasan las 24 figuras.", en: "It ends after all 24 shapes." },
  unidad: { es: "% de aciertos", en: "% correct" },
  menorEsMejor: false,
  escala: [50, 97],
  limites: [0, 100],
  duracionMinima: 25000,
  diaria: false,
  sala: false,
  variantes: [],
  version: 1,
};

export default definicion;
