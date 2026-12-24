import { barajar, crearAzar } from "@/motor/azar";

export const LADO = 3;
/** Toques mínimos de cada tablero. En 3 por 3 la solución es única. */
export const TABLEROS = [3, 4, 5];

export const vecinas = (i: number) => {
  const [f, c] = [Math.floor(i / LADO), i % LADO];
  return [
    i,
    ...(f > 0 ? [i - LADO] : []),
    ...(f < LADO - 1 ? [i + LADO] : []),
    ...(c > 0 ? [i - 1] : []),
    ...(c < LADO - 1 ? [i + 1] : []),
  ];
};

export function tocar(tablero: boolean[], i: number) {
  const cambian = vecinas(i);
  return tablero.map((luz, j) => (cambian.includes(j) ? !luz : luz));
}

/** Casillas que resuelven el tablero: se parte de apagado y se desordena con ellas. */
export const solucion = (semilla: string, n: number) =>
  barajar(
    crearAzar(`${semilla}:${n}`),
    Array.from({ length: LADO * LADO }, (_, i) => i)
  ).slice(0, TABLEROS[n]);

export const tableroDe = (semilla: string, n: number) =>
  solucion(semilla, n).reduce(tocar, Array<boolean>(LADO * LADO).fill(false));
