import { crearAzar } from "@/motor/azar";

export type Lado = "izquierda" | "derecha";
export interface Senal {
  apunta: Lado;
  /** Flecha hueca: la regla se invierte. */
  hueca: boolean;
}

export function senales(semilla: string, total = 200): Senal[] {
  const azar = crearAzar(semilla);
  return Array.from({ length: total }, (_, i) => ({
    apunta: azar() < 0.5 ? "izquierda" : "derecha",
    // Las primeras tres son directas, para entender el juego
    hueca: azar() < 0.4 && i > 2,
  }));
}

export const correcta = ({ apunta, hueca }: Senal): Lado =>
  hueca ? (apunta === "izquierda" ? "derecha" : "izquierda") : apunta;
