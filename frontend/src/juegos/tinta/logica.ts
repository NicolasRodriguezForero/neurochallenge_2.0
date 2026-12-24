import { crearAzar, entero } from "@/motor/azar";

/* Sin rojo ni verde: son los que más se confunden con daltonismo. */
export const COLORES = [
  { nombre: { es: "Azul", en: "Blue" }, valor: "#3D8BFF" },
  { nombre: { es: "Amarillo", en: "Yellow" }, valor: "#FFD23F" },
  { nombre: { es: "Rosa", en: "Pink" }, valor: "#FF7AC6" },
  { nombre: { es: "Blanco", en: "White" }, valor: "#FFFFFF" },
];

export interface Palabra {
  dice: number;
  tinta: number;
}

export function palabras(semilla: string, total = 160): Palabra[] {
  const azar = crearAzar(semilla);
  const lista: Palabra[] = [];
  while (lista.length < total) {
    const dice = entero(azar, 0, 3);
    let tinta = azar() < 0.2 ? dice : (dice + entero(azar, 1, 3)) % 4;
    // Dos tintas iguales seguidas dejarían la respuesta bajo el dedo
    if (tinta === lista.at(-1)?.tinta) tinta = (tinta + 1) % 4;
    lista.push({ dice, tinta });
  }
  return lista;
}
