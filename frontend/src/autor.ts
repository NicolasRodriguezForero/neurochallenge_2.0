import type { Texto } from "@/motor/idioma";

/** Quién hizo el sitio. Se muestra en el pie. */
export const AUTOR: { nombre: string; oficio: Texto; empresa: string; lema: Texto } = {
  nombre: "Nicolas Rodríguez Forero",
  oficio: { es: "Ingeniero en IA", en: "AI Engineer" },
  empresa: "Gizmo Dev Studio",
  lema: { es: "Construyendo cosas divertidas", en: "Building fun things" },
};
