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
  pasos: [
    { es: "Pon el dedo o el ratón en el inicio del camino.", en: "Put your finger or mouse at the start of the path." },
    { es: "Llévalo hasta el final sin salirte.", en: "Take it to the end without leaving the path." },
    { es: "Si te sales, vuelves un poco atrás.", en: "If you leave it, you go back a little." },
  ],
  termina: { es: "Termina cuando llegas al final.", en: "It ends when you reach the end." },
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
