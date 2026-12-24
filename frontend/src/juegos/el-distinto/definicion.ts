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
