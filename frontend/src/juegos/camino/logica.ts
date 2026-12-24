import { barajar, crearAzar, entero, type Azar } from "@/motor/azar";

export interface Tablero {
  lado: number;
  /** Una solución. La primera casilla es el punto de partida. */
  ruta: number[];
}

export const TABLEROS = [
  { lado: 4, casillas: 13 },
  { lado: 5, casillas: 19 },
  { lado: 5, casillas: 23 },
];

export const vecinas = (lado: number, i: number) => {
  const [f, c] = [Math.floor(i / lado), i % lado];
  return [
    ...(f > 0 ? [i - lado] : []),
    ...(f < lado - 1 ? [i + lado] : []),
    ...(c > 0 ? [i - 1] : []),
    ...(c < lado - 1 ? [i + 1] : []),
  ];
};

/** Camino al azar que prefiere las casillas con menos salidas, para llegar lejos. */
function caminar(azar: Azar, lado: number, largo: number) {
  const ruta = [entero(azar, 0, lado * lado - 1)];
  while (ruta.length < largo) {
    const libres = (i: number) => vecinas(lado, i).filter((v) => !ruta.includes(v));
    const opciones = barajar(azar, libres(ruta.at(-1)!));
    if (!opciones.length) break;
    if (azar() < 0.8) opciones.sort((a, b) => libres(a).length - libres(b).length);
    ruta.push(opciones[0]);
  }
  return ruta;
}

export function tableroDe(semilla: string, n: number): Tablero {
  const { lado, casillas } = TABLEROS[n];
  const azar = crearAzar(`${semilla}:${n}`);
  let mejor: number[] = [];
  for (let i = 0; i < 400 && mejor.length < casillas; i++) {
    const ruta = caminar(azar, lado, casillas);
    if (ruta.length > mejor.length) mejor = ruta;
  }
  return { lado, ruta: mejor };
}

/** Mover a una casilla vecina la agrega; volver a una anterior deshace hasta ella. */
export function mover(tablero: Tablero, linea: number[], i: number): number[] {
  const antes = linea.indexOf(i);
  if (antes >= 0) return linea.slice(0, antes + 1);
  return tablero.ruta.includes(i) && vecinas(tablero.lado, linea.at(-1)!).includes(i)
    ? [...linea, i]
    : linea;
}
