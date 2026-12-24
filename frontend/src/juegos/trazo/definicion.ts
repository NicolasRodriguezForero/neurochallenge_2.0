import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "trazo",
  familia: "coordinacion",
  orden: 16,
  nombre: { es: "Trazo", en: "Trace" },
  gancho: {
    es: "Sin salirte del camino",
    en: "Stay on the path",
  },
  accion: {
    es: "Recorre el camino con el dedo. Salirte te devuelve.",
    en: "Trace the path. Leaving it sends you back.",
  },
  unidad: { es: "s", en: "s" },
  menorEsMejor: true,
  escala: [25000, 6000],
  limites: [1000, 300000],
  duracionMinima: 1000,
  diaria: true,
  sala: true,
  variantes: ["espejo", "oscuras"],
  fantasma: true,
  version: 1,
};

export default definicion;
