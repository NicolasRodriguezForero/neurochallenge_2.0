import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "pulso",
  familia: "coordinacion",
  orden: 15,
  nombre: { es: "Pulso", en: "Pulse" },
  gancho: {
    es: "El ritmo se apaga. Tú sigues.",
    en: "The beat fades. You keep going.",
  },
  accion: {
    es: "Toca al ritmo y mantenlo cuando desaparezca.",
    en: "Tap to the beat and hold it when it disappears.",
  },
  unidad: { es: "ms de desvío", en: "ms off" },
  menorEsMejor: true,
  escala: [140, 15],
  limites: [0, 1000],
  duracionMinima: 4000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
