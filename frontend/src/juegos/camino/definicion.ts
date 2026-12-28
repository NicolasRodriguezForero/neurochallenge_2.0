import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "camino",
  familia: "estrategia",
  orden: 23,
  nombre: { es: "Camino", en: "Path" },
  gancho: {
    es: "Una sola línea, todas las casillas",
    en: "One line, every tile",
  },
  accion: {
    es: "Cubre todas las casillas sin levantar el dedo ni repetir.",
    en: "Cover every tile without lifting or repeating.",
  },
  pasos: [
    { es: "Pon el dedo en el punto y arrástralo.", en: "Put your finger on the dot and drag it." },
    { es: "Pasa por todas las casillas, sin repetir ninguna.", en: "Go through every tile without repeating any." },
    { es: "¿Te enredaste? Puedes borrar la línea y volver a empezar.", en: "Stuck? You can clear the line and start over." },
  ],
  termina: { es: "Termina cuando completas todos los tableros.", en: "It ends when you finish all the boards." },
  unidad: { es: "s", en: "s" },
  menorEsMejor: true,
  escala: [90000, 12000],
  limites: [1500, 900000],
  duracionMinima: 1500,
  diaria: true,
  sala: false,
  variantes: ["espejo", "oscuras"],
  version: 1,
};

export default definicion;
