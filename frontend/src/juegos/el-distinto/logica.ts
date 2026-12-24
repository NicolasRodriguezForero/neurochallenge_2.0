import { crearAzar, entero } from "@/motor/azar";

export interface Tablero {
  lado: number;
  distinta: number;
  comun: string;
  otro: string;
}

/** La diferencia es de claridad, no de matiz: funciona con cualquier daltonismo. */
export const diferencia = (nivel: number) => Math.max(0.014, 0.16 * 0.87 ** (nivel - 1));

export function tableroDe(semilla: string, nivel: number): Tablero {
  const azar = crearAzar(`${semilla}:${nivel}`);
  const lado = Math.min(7, 2 + Math.floor(nivel / 3));
  const matiz = entero(azar, 0, 359);
  const tono = (claridad: number) => `oklch(${claridad.toFixed(4)} 0.13 ${matiz})`;
  const signo = azar() < 0.5 ? -1 : 1;
  return {
    lado,
    distinta: entero(azar, 0, lado * lado - 1),
    comun: tono(0.66),
    otro: tono(0.66 + signo * diferencia(nivel)),
  };
}
