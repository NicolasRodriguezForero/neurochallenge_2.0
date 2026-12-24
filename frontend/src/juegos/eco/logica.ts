import { crearAzar, entero } from "@/motor/azar";

export const ATRAS = 2;
export const TOTAL = 24;
export const FIGURAS = 6;

/** Cerca de un tercio de las figuras repite la de dos pasos atrás. */
export function serie(semilla: string) {
  const azar = crearAzar(semilla);
  const lista: number[] = [];
  while (lista.length < TOTAL) {
    const i = lista.length;
    if (i >= ATRAS && azar() < 0.35) lista.push(lista[i - ATRAS]);
    else {
      let figura = entero(azar, 0, FIGURAS - 1);
      if (i >= ATRAS && figura === lista[i - ATRAS]) figura = (figura + 1) % FIGURAS;
      lista.push(figura);
    }
  }
  return lista;
}

export const esEco = (lista: number[], i: number) =>
  i >= ATRAS && lista[i] === lista[i - ATRAS];

/** Porcentaje de aciertos: avisar cuando toca y callar cuando no. */
export function puntuar(lista: number[], avisos: Set<number>) {
  let aciertos = 0;
  for (let i = ATRAS; i < lista.length; i++)
    if (avisos.has(i) === esEco(lista, i)) aciertos++;
  return Math.round((100 * aciertos) / (lista.length - ATRAS));
}
