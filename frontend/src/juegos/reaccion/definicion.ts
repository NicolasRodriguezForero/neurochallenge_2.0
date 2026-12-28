import type { Definicion } from "@/motor/tipos";

const definicion: Definicion = {
  slug: "reaccion",
  familia: "reflejos",
  orden: 1,
  nombre: { es: "Reacción", en: "Reaction" },
  gancho: {
    es: "¿Qué tan rápido reaccionas?",
    en: "How fast do you react?",
  },
  accion: {
    es: "Toca apenas cambie el color.",
    en: "Tap the moment the color changes.",
  },
  pasos: [
    { es: "Espera mientras la pantalla está roja.", en: "Wait while the screen is red." },
    { es: "Apenas se ponga verde, toca donde quieras.", en: "As soon as it turns green, tap anywhere." },
    { es: "Si tocas antes, ese intento no cuenta y lo repites.", en: "If you tap early, that try doesn't count and you repeat it." },
  ],
  termina: { es: "Termina después de unos pocos intentos.", en: "It ends after a few tries." },
  unidad: { es: "ms", en: "ms" },
  menorEsMejor: true,
  escala: [500, 180],
  limites: [100, 3000],
  duracionMinima: 3000,
  diaria: true,
  sala: true,
  variantes: [],
  version: 1,
};

export default definicion;
