import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "secuencia",
  familia: "memoria",
  orden: 5,
  nombre: { es: "Secuencia", en: "Sequence" },
  gancho: {
    es: "¿Hasta dónde recuerdas el orden?",
    en: "How long can you keep the order?",
  },
  accion: {
    es: "Repite el orden. Cada nivel suma una casilla.",
    en: "Repeat the order. Each level adds a tile.",
  },
  unidad: { es: "niveles", en: "levels" },
  menorEsMejor: false,
  escala: [0, 10],
  limites: [0, 60],
  duracionMinima: 1200,
  diaria: true,
  sala: true,
  variantes: ["espejo", "doble"],
  version: 1,
};

export default definicion;
