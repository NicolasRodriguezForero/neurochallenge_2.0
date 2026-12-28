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
  pasos: [
    { es: "Aparece un blanco: tócalo.", en: "A target appears: tap it." },
    { es: "Sale otro en un lugar distinto. Tócalo también.", en: "Another one shows up somewhere else. Tap it too." },
    { es: "El reloj empieza con el primero.", en: "The clock starts with the first one." },
  ],
  termina: { es: "Termina después de 15 blancos.", en: "It ends after 15 targets." },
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
