import { crearAzar, entero } from "@/motor/azar";

export const INICIO = 3;

/** Un número de `largo` cifras, sin repetir la misma seguida ni empezar en cero. */
export function numeroDe(semilla: string, largo: number, intento: number) {
  const azar = crearAzar(`${semilla}:${largo}:${intento}`);
  const cifras = [entero(azar, 1, 9)];
  while (cifras.length < largo) cifras.push((cifras.at(-1)! + entero(azar, 1, 9)) % 10);
  return cifras.join("");
}

export const tiempoVisible = (largo: number, velocidad: number) =>
  (700 + largo * 420) / velocidad;
