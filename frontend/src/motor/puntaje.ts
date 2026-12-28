import { decimal, t, type Texto } from "./idioma";
import type { Definicion } from "./tipos";

type Reglas = Pick<Definicion, "escala" | "menorEsMejor" | "unidad">;

/** De 0 a 100. El backend repite la cuenta en app/catalogo.py. */
export function puntos({ escala: [peor, mejor] }: Pick<Reglas, "escala">, valor: number) {
  const parte = (valor - peor) / (mejor - peor);
  return Math.round(Math.min(1, Math.max(0, parte)) * 100);
}

const VEREDICTOS: [desde: number, texto: Texto][] = [
  [80, { es: "Excelente", en: "Excellent" }],
  [55, { es: "Muy bien", en: "Very good" }],
  [30, { es: "Vas bien", en: "Doing well" }],
  [0, { es: "Buen comienzo", en: "Good start" }],
];

/** El resultado en palabras, para quien no conoce la unidad. */
export const veredicto = (puntaje: number) => t(VEREDICTOS.find(([desde]) => puntaje >= desde)![1]);

/** "294 ms, 64 puntos": la marca y lo que vale. */
export const conPuntos = (d: Reglas, valor: number) =>
  `${marca(d, valor)}, ${puntos(d, valor)} ${t("puntos", "points")}`;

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
