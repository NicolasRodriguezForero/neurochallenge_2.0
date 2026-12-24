import { barajar, crearAzar } from "@/motor/azar";

export const BOLAS = 8;
export const OBJETIVOS = 3;
export const RONDAS = 4;
export const RADIO = 5;

export interface Bola {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Ronda {
  bolas: Bola[];
  objetivos: number[];
}

/** El campo mide 100 por 100. La velocidad sube en cada ronda. */
export function rondaDe(semilla: string, ronda: number, velocidad: number): Ronda {
  const azar = crearAzar(`${semilla}:${ronda}`);
  // Cada bola nace en su propia zona de una cuadrícula: nunca empiezan encimadas
  const zonas = barajar(azar, Array.from({ length: 9 }, (_, i) => i)).slice(0, BOLAS);
  const rapidez = (0.022 + ronda * 0.006) * velocidad;
  return {
    bolas: zonas.map((zona) => {
      const angulo = azar() * Math.PI * 2;
      return {
        x: 20 + (zona % 3) * 30 + (azar() - 0.5) * 12,
        y: 20 + Math.floor(zona / 3) * 30 + (azar() - 0.5) * 12,
        vx: Math.cos(angulo) * rapidez,
        vy: Math.sin(angulo) * rapidez,
      };
    }),
    objetivos: barajar(azar, Array.from({ length: BOLAS }, (_, i) => i)).slice(0, OBJETIVOS),
  };
}

/** Avanza `ms`: rebotan en los bordes y entre ellas. */
export function avanzar(bolas: Bola[], ms: number) {
  for (const b of bolas) {
    b.x += b.vx * ms;
    b.y += b.vy * ms;
    if (b.x < RADIO || b.x > 100 - RADIO) {
      b.vx = b.x < RADIO ? Math.abs(b.vx) : -Math.abs(b.vx);
      b.x = Math.min(100 - RADIO, Math.max(RADIO, b.x));
    }
    if (b.y < RADIO || b.y > 100 - RADIO) {
      b.vy = b.y < RADIO ? Math.abs(b.vy) : -Math.abs(b.vy);
      b.y = Math.min(100 - RADIO, Math.max(RADIO, b.y));
    }
  }
  for (let i = 0; i < bolas.length; i++)
    for (let j = i + 1; j < bolas.length; j++) {
      const [a, b] = [bolas[i], bolas[j]];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const acercan = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy < 0;
      if (dx * dx + dy * dy < (RADIO * 2) ** 2 && acercan) {
        // Masas iguales: al chocar intercambian la velocidad en la línea del golpe
        const d2 = dx * dx + dy * dy || 1;
        const k = ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / d2;
        a.vx -= k * dx;
        a.vy -= k * dy;
        b.vx += k * dx;
        b.vy += k * dy;
      }
    }
}
