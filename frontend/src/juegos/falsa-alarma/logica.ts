import { barajar, crearAzar } from "@/motor/azar";

export interface Estimulo {
  circulo: boolean;
  /** Pausa antes de mostrarlo, en ms. */
  pausa: number;
}

export const MOSTRAR = 900;
export const CASTIGO = 60;

/** Dos de cada tres son círculos: contenerse cuesta más cuando lo normal es tocar. */
export function estimulos(semilla: string, total: number): Estimulo[] {
  const azar = crearAzar(semilla);
  const circulos = Math.round((total * 2) / 3);
  return barajar(azar, Array.from({ length: total }, (_, i) => i < circulos)).map(
    (circulo) => ({ circulo, pausa: 500 + azar() * 600 })
  );
}

/** Media de los toques buenos más 60 ms por cada error. */
export function puntuar(tiempos: number[], errores: number) {
  const media = tiempos.length
    ? tiempos.reduce((s, t) => s + t, 0) / tiempos.length
    : MOSTRAR;
  return Math.max(150, Math.round(media + errores * CASTIGO));
}
