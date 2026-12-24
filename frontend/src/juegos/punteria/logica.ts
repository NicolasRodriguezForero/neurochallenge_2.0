import { crearAzar } from "@/motor/azar";

export const TOTAL = 15;

/** El primero va al centro y arranca el reloj; siguen 15. De 0 a 1. */
export function blancos(semilla: string) {
  const azar = crearAzar(semilla);
  const lista = [{ x: 0.5, y: 0.5 }];
  while (lista.length <= TOTAL) {
    const nuevo = { x: 0.1 + azar() * 0.8, y: 0.17 + azar() * 0.7 };
    const { x, y } = lista.at(-1)!;
    // Nunca pegado al anterior: habría que moverse siempre
    if (Math.hypot(nuevo.x - x, nuevo.y - y) > 0.22) lista.push(nuevo);
  }
  return lista;
}
