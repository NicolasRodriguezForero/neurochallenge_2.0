import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "calculo",
  familia: "estrategia",
  orden: 20,
  nombre: { es: "Cálculo", en: "Math check" },
  gancho: {
    es: "¿Está bien esta cuenta?",
    en: "Is this sum right?",
  },
  accion: {
    es: "Decide si la operación es correcta.",
    en: "Decide whether the operation is right.",
  },
  unidad: { es: "aciertos", en: "correct" },
  menorEsMejor: false,
  escala: [4, 30],
  limites: [0, 120],
  duracionMinima: 29000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
