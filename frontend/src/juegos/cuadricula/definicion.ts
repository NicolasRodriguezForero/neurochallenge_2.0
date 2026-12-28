import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "cuadricula",
  familia: "memoria",
  orden: 6,
  nombre: { es: "Cuadrícula", en: "Grid" },
  gancho: {
    es: "Mira un instante. Ahora márcalas.",
    en: "Look for a moment. Now mark them.",
  },
  accion: {
    es: "Marca las casillas que se encendieron.",
    en: "Mark the tiles that lit up.",
  },
  pasos: [
    { es: "Unas casillas se encienden por un segundo.", en: "Some tiles light up for one second." },
    { es: "Cuando se apaguen, toca las que estaban encendidas.", en: "When they go dark, tap the ones that were lit." },
  ],
  termina: { es: "Termina cuando fallas tres veces.", en: "It ends when you miss three times." },
  unidad: { es: "niveles", en: "levels" },
  menorEsMejor: false,
  escala: [0, 12],
  limites: [0, 60],
  duracionMinima: 1200,
  diaria: true,
  sala: true,
  variantes: ["espejo", "oscuras"],
  version: 1,
};

export default definicion;
