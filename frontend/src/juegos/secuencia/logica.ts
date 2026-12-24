import { crearAzar, entero } from "@/motor/azar";

/** Casillas de 0 a 8 en orden. Nunca se repite la misma dos veces seguidas. */
export function crearOrden(semilla: string, largo = 60) {
  const azar = crearAzar(semilla);
  const orden = [entero(azar, 0, 8)];
  while (orden.length < largo) orden.push((orden.at(-1)! + entero(azar, 1, 8)) % 9);
  return orden;
}
