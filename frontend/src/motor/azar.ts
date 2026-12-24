/** Azar con semilla. El backend tiene el mismo generador en app/catalogo.py. */
export type Azar = () => number;

export function crearAzar(semilla: string): Azar {
  let h = 2166136261;
  for (const letra of semilla) h = Math.imul(h ^ letra.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Entero entre min y max, ambos incluidos. */
export const entero = (azar: Azar, min: number, max: number) =>
  min + Math.floor(azar() * (max - min + 1));

export const elegir = <T>(azar: Azar, lista: readonly T[]): T =>
  lista[Math.floor(azar() * lista.length)];

export function barajar<T>(azar: Azar, lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const semillaNueva = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
