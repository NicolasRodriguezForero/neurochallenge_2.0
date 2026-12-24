import { crearAzar } from "@/motor/azar";

export interface Orbita {
  x: number;
  y: number;
  radio: number;
}

export interface Estado {
  orbitas: Orbita[];
  /** Órbita actual, o de la que acaba de salir. */
  actual: number;
  angulo: number;
  sentido: 1 | -1;
  vuelo: { x: number; y: number; vx: number; vy: number } | null;
  /** ms que lleva en la órbita: si se demora, se cierra. */
  espera: number;
  perdio: boolean;
}

export const PACIENCIA = 7000;

export function crearOrbitas(semilla: string, cuantas = 500): Orbita[] {
  const azar = crearAzar(semilla);
  const lista: Orbita[] = [{ x: 0, y: 0, radio: 60 }];
  while (lista.length < cuantas) {
    const antes = lista.at(-1)!;
    const n = lista.length;
    const radio = Math.max(26, 58 - n * 1.6);
    const distancia = antes.radio + radio + 55 + azar() * 40;
    // Hacia arriba, sin alejarse mucho del centro
    const desvio = (azar() - 0.5) * 1.7 - antes.x / 400;
    lista.push({
      x: antes.x + Math.sin(desvio) * distancia,
      y: antes.y - Math.cos(desvio) * distancia,
      radio,
    });
  }
  return lista;
}

export const crearEstado = (semilla: string): Estado => ({
  orbitas: crearOrbitas(semilla),
  actual: 0,
  angulo: Math.PI / 2,
  sentido: 1,
  vuelo: null,
  espera: 0,
  perdio: false,
});

/** Radianes por milisegundo: sube con cada salto hasta un tope. */
export const giro = (salto: number) => Math.min(0.0042, 0.0021 + salto * 0.00009);

export function posicion(e: Estado) {
  if (e.vuelo) return { x: e.vuelo.x, y: e.vuelo.y };
  const o = e.orbitas[e.actual];
  return { x: o.x + Math.cos(e.angulo) * o.radio, y: o.y + Math.sin(e.angulo) * o.radio };
}

export function soltar(e: Estado) {
  if (e.vuelo || e.perdio) return;
  const { x, y } = posicion(e);
  const v = 0.42;
  e.vuelo = {
    x,
    y,
    vx: -Math.sin(e.angulo) * e.sentido * v,
    vy: Math.cos(e.angulo) * e.sentido * v,
  };
}

/** Avanza `ms`. Devuelve true si cayó en la órbita siguiente. */
export function avanzar(e: Estado, ms: number): boolean {
  if (e.perdio) return false;
  if (!e.vuelo) {
    e.angulo += giro(e.actual) * e.sentido * ms;
    e.espera += ms;
    if (e.espera > PACIENCIA) e.perdio = true;
    return false;
  }
  const v = e.vuelo;
  const meta = e.orbitas[e.actual + 1];
  // En pasos cortos, para no atravesar una órbita pequeña en un cuadro lento
  for (let queda = ms; queda > 0; queda -= 8) {
    const paso = Math.min(8, queda);
    v.x += v.vx * paso;
    v.y += v.vy * paso;
    const dx = v.x - meta.x;
    const dy = v.y - meta.y;
    if (Math.hypot(dx, dy) <= meta.radio) {
      e.actual++;
      e.angulo = Math.atan2(dy, dx);
      // Sigue girando hacia donde traía el impulso
      e.sentido = dx * v.vy - dy * v.vx >= 0 ? 1 : -1;
      e.vuelo = null;
      e.espera = 0;
      return true;
    }
    if (dx * v.vx + dy * v.vy > 0 && Math.hypot(dx, dy) > meta.radio * 1.6) {
      e.perdio = true;
      return false;
    }
  }
  return false;
}
