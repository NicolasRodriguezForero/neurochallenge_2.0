import { barajar, crearAzar, entero } from "@/motor/azar";

export interface Figura {
  forma: number;
  giro: number;
  cantidad: number;
  llena: number;
}

export interface Pregunta {
  serie: Figura[];
  opciones: Figura[];
  correcta: number;
}

/** Cuántos valores tiene cada rasgo antes de repetirse. */
const CICLOS: Record<keyof Figura, number> = { forma: 3, giro: 4, cantidad: 3, llena: 2 };
const RASGOS = Object.keys(CICLOS) as (keyof Figura)[];

const iguales = (a: Figura, b: Figura) => RASGOS.every((r) => a[r] === b[r]);

/** Cinco figuras y la sexta por adivinar. Más rasgos cambian a medida que sube el nivel. */
export function preguntaDe(semilla: string, nivel: number): Pregunta {
  const azar = crearAzar(`${semilla}:${nivel}`);
  const cambian = barajar(azar, RASGOS).slice(0, Math.min(4, 1 + Math.floor((nivel - 1) / 3)));
  const inicio = Object.fromEntries(RASGOS.map((r) => [r, entero(azar, 0, CICLOS[r] - 1)])) as unknown as Figura;
  const paso = Object.fromEntries(
    RASGOS.map((r) => [r, cambian.includes(r) ? (azar() < 0.5 ? 1 : CICLOS[r] - 1) : 0])
  ) as unknown as Figura;
  const figura = (i: number) =>
    Object.fromEntries(RASGOS.map((r) => [r, (inicio[r] + paso[r] * i) % CICLOS[r]])) as unknown as Figura;

  const buena = figura(5);
  const opciones = [buena];
  while (opciones.length < 4) {
    // Las falsas se equivocan primero en lo que sí cambia: ahí está la trampa
    const rasgo = opciones.length < 3 || azar() < 0.5 ? cambian[entero(azar, 0, cambian.length - 1)] : RASGOS[entero(azar, 0, 3)];
    const base = opciones[entero(azar, 0, opciones.length - 1)];
    const falsa = { ...base, [rasgo]: (base[rasgo] + 1) % CICLOS[rasgo] };
    if (!opciones.some((o) => iguales(o, falsa))) opciones.push(falsa);
    else {
      const otro = RASGOS[entero(azar, 0, 3)];
      const mezcla = { ...base, [otro]: (base[otro] + 1) % CICLOS[otro] };
      if (!opciones.some((o) => iguales(o, mezcla))) opciones.push(mezcla);
    }
  }
  const mezcladas = barajar(azar, opciones);
  return {
    serie: [0, 1, 2, 3, 4].map(figura),
    opciones: mezcladas,
    correcta: mezcladas.indexOf(buena),
  };
}
