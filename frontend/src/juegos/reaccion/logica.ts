import { crearAzar } from "@/motor/azar";

/** Milisegundos de espera antes de cada cambio. Sobran por si hay salidas en falso. */
export function esperas(semilla: string) {
  const azar = crearAzar(semilla);
  return Array.from({ length: 60 }, () => 1200 + azar() * 2300);
}
