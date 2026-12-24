import { crearAzar, entero } from "@/motor/azar";

export const GUIA = 8;

/** Milisegundos entre golpes: de 80 a 130 por minuto. */
export const intervaloDe = (semilla: string) =>
  Math.round(60_000 / entero(crearAzar(semilla), 80, 130));

/** Desvío medio entre el tiempo de cada toque y el pulso original. */
export function puntuar(toques: number[], intervalo: number) {
  const desvios = toques.slice(1).map((t, i) => Math.abs(t - toques[i] - intervalo));
  return Math.min(1000, Math.round(desvios.reduce((s, d) => s + d, 0) / desvios.length));
}
