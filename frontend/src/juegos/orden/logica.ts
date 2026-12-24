import { barajar, crearAzar } from "@/motor/azar";

export const COLUMNAS = 5;
export const CASILLAS = 25;
export const INICIO = 4;
export const MAXIMO = CASILLAS;

/** Casilla de cada número: el 1 está en la posición 0 de la lista. */
export const lugares = (semilla: string, cuantos: number) =>
  barajar(
    crearAzar(`${semilla}:${cuantos}`),
    Array.from({ length: CASILLAS }, (_, i) => i)
  ).slice(0, cuantos);
