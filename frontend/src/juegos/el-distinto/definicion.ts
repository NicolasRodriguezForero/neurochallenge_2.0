import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "el-distinto",
  familia: "atencion",
  orden: 11,
  nombre: { es: "El distinto", en: "Odd one out" },
  gancho: {
    es: "Una de estas no es igual",
    en: "One of these is different",
  },
  accion: {
    es: "Encuentra la casilla con un tono apenas diferente.",
    en: "Find the tile with a slightly different shade.",
  },
  pasos: [
    { es: "Todas las casillas parecen iguales, pero una tiene otro tono.", en: "All the tiles look the same, but one has another shade." },
    { es: "Encuéntrala y tócala antes de 12 segundos.", en: "Find it and tap it within 12 seconds." },
  ],
  termina: { es: "Termina cuando fallas tres veces.", en: "It ends when you miss three times." },
  unidad: { es: "niveles", en: "levels" },
  menorEsMejor: false,
  escala: [0, 22],
  limites: [0, 100],
  duracionMinima: 800,
  diaria: true,
  sala: true,
  variantes: ["espejo", "oscuras"],
  version: 1,
};

export default definicion;
