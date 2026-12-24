import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "rastro",
  familia: "atencion",
  orden: 13,
  nombre: { es: "Rastro", en: "Trail" },
  gancho: {
    es: "No les quites el ojo",
    en: "Keep your eyes on them",
  },
  accion: {
    es: "Sigue tres bolas entre ocho iguales.",
    en: "Follow three balls among eight identical ones.",
  },
  unidad: { es: "bolas de 12", en: "balls of 12" },
  menorEsMejor: false,
  escala: [4, 12],
  limites: [0, 12],
  duracionMinima: 12000,
  diaria: false,
  sala: false,
  variantes: ["doble", "espejo"],
  version: 1,
};

export default definicion;
