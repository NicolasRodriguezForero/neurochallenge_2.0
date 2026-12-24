import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "punteria",
  familia: "coordinacion",
  orden: 14,
  nombre: { es: "Puntería", en: "Aim" },
  gancho: {
    es: "15 blancos. ¿Listo?",
    en: "15 targets. Ready?",
  },
  accion: {
    es: "Dale a 15 blancos lo más rápido que puedas.",
    en: "Hit 15 targets as fast as you can.",
  },
  unidad: { es: "ms por blanco", en: "ms per target" },
  menorEsMejor: true,
  escala: [1200, 400],
  limites: [120, 10000],
  duracionMinima: 1800,
  diaria: true,
  sala: true,
  variantes: ["espejo", "oscuras"],
  fantasma: true,
  version: 1,
};

export default definicion;
