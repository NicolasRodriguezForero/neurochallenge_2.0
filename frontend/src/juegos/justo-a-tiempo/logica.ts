import { crearAzar } from "@/motor/azar";

export const RONDAS = 5;

/** Milisegundos que tarda el anillo en llegar a la marca en cada ronda. */
export function duraciones(semilla: string, velocidad: number) {
  const azar = crearAzar(semilla);
  return Array.from({ length: RONDAS }, () => (1000 + azar() * 1300) / velocidad);
}

/** Después de una vez y media el anillo desaparece: es el error máximo. */
export const errorDe = (tiempo: number, duracion: number) =>
  Math.min(tiempo - duracion, duracion / 2);

export const puntuar = (errores: number[]) =>
  Math.round(errores.reduce((s, e) => s + Math.abs(e), 0) / errores.length);
