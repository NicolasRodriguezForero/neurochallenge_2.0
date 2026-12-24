import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "orbita",
  familia: "coordinacion",
  orden: 17,
  nombre: { es: "Órbita", en: "Orbit" },
  gancho: {
    es: "Salta de órbita en órbita",
    en: "Jump from orbit to orbit",
  },
  accion: {
    es: "Toca para soltarte y caer en la siguiente órbita.",
    en: "Tap to let go and land on the next orbit.",
  },
  unidad: { es: "saltos", en: "jumps" },
  menorEsMejor: false,
  escala: [0, 20],
  limites: [0, 500],
  duracionMinima: 300,
  diaria: true,
  sala: true,
  variantes: ["doble", "espejo"],
  fantasma: true,
  version: 1,
};

export default definicion;
