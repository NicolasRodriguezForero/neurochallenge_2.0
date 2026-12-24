import { barajar, type Azar } from "@/motor/azar";

export type Ficha = "X" | "O";
export type Tablero = (Ficha | null)[];

export const LINEAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const vacio = (): Tablero => Array(9).fill(null);
export const libres = (t: Tablero) => t.flatMap((c, i) => (c ? [] : [i]));

export const lineaGanadora = (t: Tablero) =>
  LINEAS.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]);

const otra = (f: Ficha): Ficha => (f === "X" ? "O" : "X");

/** Valor de la posición para quien mueve: positivo si gana. */
function valorar(t: Tablero, turno: Ficha): number {
  if (lineaGanadora(t)) return -1 - libres(t).length; // acaba de ganar la otra
  const casillas = libres(t);
  if (!casillas.length) return 0;
  let mejor = -Infinity;
  for (const i of casillas) {
    t[i] = turno;
    mejor = Math.max(mejor, -valorar(t, otra(turno)));
    t[i] = null;
  }
  return mejor;
}

export function mejorJugada(tablero: Tablero, turno: Ficha, azar: Azar) {
  const t = [...tablero];
  let mejor = -1;
  let valor = -Infinity;
  for (const i of barajar(azar, libres(t))) {
    t[i] = turno;
    const v = -valorar(t, otra(turno));
    t[i] = null;
    if (v > valor) [mejor, valor] = [i, v];
  }
  return mejor;
}

/** Con cada victoria la máquina se equivoca menos. Desde la sexta, nunca. */
export const descuido = (victorias: number) => [0.7, 0.45, 0.28, 0.16, 0.08, 0.03][victorias] ?? 0;

export function jugadaMaquina(t: Tablero, victorias: number, azar: Azar) {
  return azar() < descuido(victorias)
    ? barajar(azar, libres(t))[0]
    : mejorJugada(t, "O", azar);
}
