import { decimal, t } from "./idioma";
import type { Definicion } from "./tipos";

type Reglas = Pick<Definicion, "escala" | "menorEsMejor" | "unidad">;

/** De 0 a 100. El backend repite la cuenta en app/catalogo.py. */
export function puntos({ escala: [peor, mejor] }: Pick<Reglas, "escala">, valor: number) {
  const parte = (valor - peor) / (mejor - peor);
  return Math.round(Math.min(1, Math.max(0, parte)) * 100);
}

export const esMejor = (d: Pick<Reglas, "menorEsMejor">, a: number, b: number) =>
  d.menorEsMejor ? a < b : a > b;

export const mejorDe = (d: Pick<Reglas, "menorEsMejor">, valores: number[]) =>
  valores.reduce((m, v) => (esMejor(d, v, m) ? v : m));

/** La cifra sin unidad: "243", o "12,4" si se mide en segundos. */
export const cifra = (d: Pick<Reglas, "unidad">, valor: number) =>
  d.unidad.es === "s" ? decimal(valor / 1000) : String(Math.round(valor));

export const marca = (d: Pick<Reglas, "unidad">, valor: number) =>
  `${cifra(d, valor)} ${t(d.unidad)}`;

export function mediana(lista: number[]) {
  const o = [...lista].sort((a, b) => a - b);
  const m = o.length >> 1;
  return Math.round(o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2);
}
