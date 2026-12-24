import { crearAzar } from "@/motor/azar";

export interface Lugar {
  x: number;
  y: number;
}

export const ANCHO = 11;
/** Cuántas muestras puede saltar el dedo entre dos avisos del navegador. */
const VENTANA = 14;

/** Camino suave de arriba abajo en un campo de 100 por 100, en muestras seguidas. */
export function camino(semilla: string): Lugar[] {
  const azar = crearAzar(semilla);
  const filas = 6;
  let derecha = azar() < 0.5;
  const nudos: Lugar[] = [];
  for (let i = 0; i <= filas; i++) {
    nudos.push({
      x: derecha ? 62 + azar() * 28 : 10 + azar() * 28,
      y: 8 + (i * 84) / filas,
    });
    derecha = !derecha;
  }
  const muestras: Lugar[] = [];
  for (let i = 0; i < nudos.length - 1; i++) {
    const [a, b, c, d] = [nudos[i - 1] ?? nudos[i], nudos[i], nudos[i + 1], nudos[i + 2] ?? nudos[i + 1]];
    for (let paso = 0; paso < 40; paso++) {
      const t = paso / 40;
      const curva = (p: number, q: number, r: number, s: number) =>
        0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
      muestras.push({ x: curva(a.x, b.x, c.x, d.x), y: curva(a.y, b.y, c.y, d.y) });
    }
  }
  muestras.push(nudos.at(-1)!);
  return muestras;
}

const distancia = (a: Lugar, b: Lugar) => Math.hypot(a.x - b.x, a.y - b.y);

/** Nuevo avance al mover el dedo a `p`, o "fuera" si se salió del camino. */
export function avanzar(muestras: Lugar[], avance: number, p: Lugar): number | "fuera" {
  let nuevo = avance;
  let cerca = distancia(muestras[avance], p) <= ANCHO / 2;
  for (let i = avance; i < Math.min(muestras.length, avance + VENTANA); i++)
    if (distancia(muestras[i], p) <= ANCHO / 2) {
      cerca = true;
      nuevo = i;
    }
  // Volver un poco atrás por el mismo camino no es salirse
  for (let i = Math.max(0, avance - VENTANA * 2); !cerca && i < avance; i++)
    cerca = distancia(muestras[i], p) <= ANCHO / 2;
  return cerca ? nuevo : "fuera";
}

/** Al salirse se vuelve al último cuarto completado. */
export const puntoDeControl = (muestras: Lugar[], avance: number) => {
  const cuarto = Math.floor((muestras.length - 1) / 4);
  return Math.floor(avance / cuarto) * cuarto;
};
