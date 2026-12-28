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
  pasos: [
    { es: "Mira la fila de figuras y descubre qué cambia.", en: "Look at the row of shapes and find what changes." },
    { es: "Toca la figura que iría en el signo de pregunta.", en: "Tap the shape that would go in the question mark." },
  ],
  termina: { es: "Termina cuando fallas dos veces.", en: "It ends when you miss twice." },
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
