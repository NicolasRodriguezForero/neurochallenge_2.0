import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "doble-via",
  familia: "reflejos",
  orden: 4,
  nombre: { es: "Doble vía", en: "Two way" },
  gancho: {
    es: "La flecha a veces miente",
    en: "Sometimes the arrow lies",
  },
  accion: {
    es: "Flecha llena: su lado. Flecha hueca: el contrario.",
    en: "Solid arrow: its side. Hollow arrow: the other side.",
  },
  unidad: { es: "aciertos", en: "correct" },
  menorEsMejor: false,
  escala: [5, 40],
  limites: [0, 150],
  duracionMinima: 29000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
