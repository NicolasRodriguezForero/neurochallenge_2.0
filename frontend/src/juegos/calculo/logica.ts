import { crearAzar, elegir, entero } from "@/motor/azar";

export interface Cuenta {
  texto: string;
  correcta: boolean;
}

export function cuentas(semilla: string, total = 160): Cuenta[] {
  const azar = crearAzar(semilla);
  return Array.from({ length: total }, (_, i) => {
    // Cada cinco cuentas crecen los números
    const tope = 9 + Math.floor(i / 5) * 6;
    const signo = elegir(azar, i < 4 ? ["+"] : ["+", "−", "×"]);
    let a = entero(azar, 2, tope);
    let b = entero(azar, 2, tope);
    if (signo === "×") [a, b] = [entero(azar, 2, Math.min(12, 4 + Math.floor(i / 5))), entero(azar, 2, 9)];
    if (signo === "−" && b > a) [a, b] = [b, a];
    const real = signo === "+" ? a + b : signo === "−" ? a - b : a * b;
    const correcta = azar() < 0.5;
    let muestra = real;
    if (!correcta) {
      const error = elegir(azar, signo === "×" ? [a, b, 1] : real > 12 ? [1, 2, 10] : [1, 2]);
      muestra = real - error >= 0 && azar() < 0.5 ? real - error : real + error;
    }
    return { texto: `${a} ${signo} ${b} = ${muestra}`, correcta };
  });
}
