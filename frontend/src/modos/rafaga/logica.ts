import { barajar, crearAzar } from "@/motor/azar";

export const VIDAS = 3;

/** Tiempo de cada microjuego: baja un 4 % cada vez, hasta 2 segundos. */
export const tiempoDe = (n: number) => Math.max(2000, Math.round(5000 * 0.96 ** n));

/** Orden de los microjuegos: salen todos antes de repetir y nunca dos iguales seguidos. */
export function serie(semilla: string, disponibles: string[], largo = 1000) {
  const azar = crearAzar(semilla);
  const lista: string[] = [];
  while (lista.length < largo) {
    const vuelta = barajar(azar, disponibles);
    if (vuelta.length > 1 && vuelta[0] === lista.at(-1)) vuelta.reverse();
    lista.push(...vuelta);
  }
  return lista;
}
