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
    es: "Avisa cuando la figura sea igual a la de hace dos pasos.",
    en: "Call it when the shape matches the one two steps back.",
  },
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
