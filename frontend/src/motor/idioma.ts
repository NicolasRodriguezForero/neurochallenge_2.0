import { useSyncExternalStore } from "react";

export type Idioma = "es" | "en";
export type Texto = { es: string; en: string };

const CLAVE = "nc-idioma";
const oyentes = new Set<() => void>();

function inicial(): Idioma {
  if (typeof localStorage === "undefined") return "es";
  const guardado = localStorage.getItem(CLAVE);
  if (guardado === "es" || guardado === "en") return guardado;
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

let idioma: Idioma = inicial();

export const idiomaActual = () => idioma;

/** t("Jugar", "Play") o t({ es, en }) en el idioma actual. */
export function t(es: string, en: string): string;
export function t(texto: Texto): string;
export function t(a: string | Texto, b?: string): string {
  if (typeof a === "string") return idioma === "es" ? a : b!;
  return a[idioma];
}

export function cambiarIdioma(nuevo: Idioma) {
  idioma = nuevo;
  localStorage.setItem(CLAVE, nuevo);
  document.documentElement.lang = nuevo;
  oyentes.forEach((avisar) => avisar());
}

export const useIdioma = () =>
  useSyncExternalStore((avisar) => {
    oyentes.add(avisar);
    return () => oyentes.delete(avisar);
  }, idiomaActual);

/** Número con coma o punto decimal según el idioma. */
export const decimal = (n: number, cifras = 1) =>
  n.toLocaleString(idioma === "es" ? "es-CO" : "en-US", {
    minimumFractionDigits: cifras,
    maximumFractionDigits: cifras,
  });

/** "24 de diciembre" a partir de AAAA-MM-DD. */
export const fechaLarga = (fecha: string) =>
  new Date(`${fecha}T12:00:00`).toLocaleDateString(idioma === "es" ? "es-CO" : "en-US", {
    day: "numeric",
    month: "long",
  });
