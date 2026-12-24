import { barajar, crearAzar } from "@/motor/azar";

export const LADO = 5;
export const TOTAL = LADO * LADO;

export const tabla = (semilla: string) =>
  barajar(crearAzar(semilla), Array.from({ length: TOTAL }, (_, i) => i + 1));
