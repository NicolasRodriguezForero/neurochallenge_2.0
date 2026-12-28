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
  pasos: [
    { es: "Aparece una cuenta ya resuelta.", en: "A solved sum appears." },
    { es: "Decide si el resultado está bien o está mal.", en: "Decide whether the result is right or wrong." },
  ],
  termina: { es: "Dura 30 segundos. Cada error te quita uno.", en: "It lasts 30 seconds. Each mistake costs you one." },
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
