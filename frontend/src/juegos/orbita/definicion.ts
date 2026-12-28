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
  pasos: [
    { es: "Un punto gira alrededor de un círculo.", en: "A dot spins around a circle." },
    { es: "Toca para que salga volando hacia el siguiente.", en: "Tap to send it flying to the next one." },
    { es: "No esperes mucho: el círculo se cierra.", en: "Don't wait too long: the circle closes." },
  ],
  termina: { es: "Termina cuando no alcanzas el siguiente círculo.", en: "It ends when you miss the next circle." },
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
