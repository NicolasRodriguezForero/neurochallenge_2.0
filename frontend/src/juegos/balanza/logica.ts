import { barajar, crearAzar, entero } from "@/motor/azar";

export const FIGURAS = ["circulo", "triangulo", "cuadrado"] as const;
export type Figura = (typeof FIGURAS)[number];

export interface Pesaje {
  izquierda: Figura[];
  derecha: Figura[];
}

export type Pesos = Record<Figura, number>;

export const pesar = (pesos: Pesos, lado: Figura[]) =>
  lado.reduce((suma, f) => suma + pesos[f], 0);

export function crear(semilla: string, total = 120) {
  const azar = crearAzar(semilla);
  const [a, b, c] = barajar(azar, [1, 2, 4]);
  const pesos: Pesos = { circulo: a, triangulo: b, cuadrado: c };
  const pesajes: Pesaje[] = [];
  while (pesajes.length < total) {
    const tope = Math.min(6, 2 + Math.floor(pesajes.length / 3));
    const lado = () =>
      Array.from({ length: entero(azar, Math.max(1, tope - 2), tope) }, () => FIGURAS[entero(azar, 0, 2)]);
    const p = { izquierda: lado(), derecha: lado() };
    if (pesar(pesos, p.izquierda) !== pesar(pesos, p.derecha)) pesajes.push(p);
  }
  return { pesos, pesajes };
}
