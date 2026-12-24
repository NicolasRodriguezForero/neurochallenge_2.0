import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "patron",
  familia: "estrategia",
  orden: 24,
  nombre: { es: "Patrón", en: "Pattern" },
  gancho: {
    es: "¿Cuál sigue?",
    en: "What comes next?",
  },
  accion: {
    es: "Descubre la regla y elige la figura que sigue.",
    en: "Find the rule and pick the next shape.",
  },
  unidad: { es: "niveles", en: "levels" },
  menorEsMejor: false,
  escala: [0, 14],
  limites: [0, 60],
  duracionMinima: 800,
  diaria: true,
  sala: false,
  variantes: [],
  version: 1,
};

export default definicion;
