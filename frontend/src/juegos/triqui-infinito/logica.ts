import { barajar, type Azar } from "@/motor/azar";
import { LINEAS, descuido, type Ficha, type Tablero } from "@/juegos/triqui/logica";

export const FICHAS = 3;

/** Casillas de cada quien, de la más vieja a la más nueva. */
export type Mesa = Record<Ficha, number[]>;

export const mesaVacia = (): Mesa => ({ X: [], O: [] });
export const libres = (m: Mesa) =>
  [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !m.X.includes(i) && !m.O.includes(i));

/** Pone una ficha. Si ya había tres, la más vieja desaparece. */
export const poner = (m: Mesa, quien: Ficha, casilla: number): Mesa => ({
  ...m,
  [quien]: [...m[quien].slice(-(FICHAS - 1)), casilla],
});

export const lineaDe = (fichas: number[]) =>
  LINEAS.find((linea) => linea.every((i) => fichas.includes(i)));

export const aTablero = (m: Mesa): Tablero =>
  Array.from({ length: 9 }, (_, i) =>
    m.X.includes(i) ? "X" : m.O.includes(i) ? "O" : null
  );

const otra = (f: Ficha): Ficha => (f === "X" ? "O" : "X");

/** Mira hacia adelante teniendo en cuenta que las fichas desaparecen. */
function valorar(m: Mesa, turno: Ficha, fondo: number, alfa: number, beta: number): number {
  if (lineaDe(m[otra(turno)])) return -10 - fondo;
  if (!fondo) return 0;
  for (const i of libres(m)) {
    const v = -valorar(poner(m, turno, i), otra(turno), fondo - 1, -beta, -alfa);
    if (v >= beta) return v;
    alfa = Math.max(alfa, v);
  }
  return alfa;
}

export function mejorJugada(m: Mesa, turno: Ficha, fondo: number, azar: Azar) {
  let mejor = -1;
  let valor = -Infinity;
  for (const i of barajar(azar, libres(m))) {
    const v = -valorar(poner(m, turno, i), otra(turno), fondo - 1, -Infinity, -valor);
    if (v > valor) [mejor, valor] = [i, v];
  }
  return mejor;
}

/** Con cada victoria se descuida menos y piensa más adelante. */
export function jugadaMaquina(m: Mesa, victorias: number, azar: Azar) {
  return azar() < descuido(victorias)
    ? barajar(azar, libres(m))[0]
    : mejorJugada(m, "O", Math.min(8, 2 + victorias), azar);
}
