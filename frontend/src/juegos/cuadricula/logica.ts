import { barajar, crearAzar } from "@/motor/azar";

export interface Tablero {
  lado: number;
  marcadas: number[];
}

export function tableroDe(semilla: string, nivel: number): Tablero {
  const lado = Math.min(7, 3 + Math.floor((nivel - 1) / 3));
  const casillas = lado * lado;
  const cuantas = Math.min(nivel + 2, Math.floor(casillas * 0.45));
  const azar = crearAzar(`${semilla}:${nivel}`);
  return {
    lado,
    marcadas: barajar(azar, Array.from({ length: casillas }, (_, i) => i)).slice(0, cuantas),
  };
}
