import type { Texto } from "@/motor/idioma";
import type { Resumen } from "./estadisticas";

export interface Logro {
  clave: string;
  nombre: Texto;
  como: Texto;
  /** No se explica hasta conseguirlo. */
  secreto?: boolean;
  cumple: (r: Resumen) => boolean;
}

const logro = (clave: string, es: string, en: string, comoEs: string, comoEn: string, cumple: Logro["cumple"], secreto = false): Logro =>
  ({ clave, nombre: { es, en }, como: { es: comoEs, en: comoEn }, cumple, secreto });

const puntosEn = (slug: string, minimo: number) => (r: Resumen) => (r.mejores[slug] ?? 0) >= minimo;
const nivel = (r: Resumen, minimo: number) => Object.values(r.niveles).filter((n) => n >= minimo).length;

export const LOGROS: Logro[] = [
  logro("primera", "Encendido", "Switched on", "Juega tu primera partida.", "Play your first game.", (r) => r.partidas >= 1),
  logro("diez", "Calentando", "Warming up", "Juega 10 partidas.", "Play 10 games.", (r) => r.partidas >= 10),
  logro("cien", "Cien", "One hundred", "Juega 100 partidas.", "Play 100 games.", (r) => r.partidas >= 100),
  logro("quinientas", "Medio millar", "Five hundred", "Juega 500 partidas.", "Play 500 games.", (r) => r.partidas >= 500),
  logro("cinco-juegos", "Curiosidad", "Curious", "Prueba 5 juegos distintos.", "Try 5 different games.", (r) => r.juegos >= 5),
  logro("doce-juegos", "Medio catálogo", "Halfway through", "Prueba 12 juegos distintos.", "Try 12 different games.", (r) => r.juegos >= 12),
  logro("todos", "De todo un poco", "A bit of everything", "Prueba los 24 juegos.", "Try all 24 games.", (r) => r.juegos >= 24),
  logro("ronda", "Primera ronda", "First round", "Completa una ronda diaria.", "Finish a daily round.", (r) => r.rondas >= 1),
  logro("ronda-10", "Diez mañanas", "Ten mornings", "Completa 10 rondas diarias.", "Finish 10 daily rounds.", (r) => r.rondas >= 10),
  logro("ronda-50", "Cincuenta días", "Fifty days", "Completa 50 rondas diarias.", "Finish 50 daily rounds.", (r) => r.rondas >= 50),
  logro("racha-3", "Tres seguidos", "Three in a row", "Llega a una racha de 3 días.", "Reach a 3-day streak.", (r) => r.racha >= 3),
  logro("racha-7", "Semana completa", "Full week", "Llega a una racha de 7 días.", "Reach a 7-day streak.", (r) => r.racha >= 7),
  logro("racha-30", "Un mes entero", "A whole month", "Llega a una racha de 30 días.", "Reach a 30-day streak.", (r) => r.racha >= 30),
  logro("ronda-60", "Buen día", "Good day", "Haz 60 o más en una ronda.", "Score 60 or more in a round.", (r) => r.mejorRonda >= 60),
  logro("ronda-85", "Día redondo", "Great day", "Haz 85 o más en una ronda.", "Score 85 or more in a round.", (r) => r.mejorRonda >= 85),
  logro("rafaga-10", "Mecha corta", "Short fuse", "Encadena 10 en Ráfaga.", "Chain 10 in Rush.", (r) => r.rafaga >= 10),
  logro("rafaga-20", "Sin respirar", "Breathless", "Encadena 20 en Ráfaga.", "Chain 20 in Rush.", (r) => r.rafaga >= 20),
  logro("rafaga-40", "Imparable", "Unstoppable", "Encadena 40 en Ráfaga.", "Chain 40 in Rush.", (r) => r.rafaga >= 40),
  logro("reto", "Acepto", "You're on", "Juega un reto que te enviaron.", "Play a challenge someone sent you.", (r) => r.retos >= 1),
  logro("semana", "Al revés también", "Twisted", "Juega el reto de la semana.", "Play the weekly challenge.", (r) => r.semanas >= 1),
  logro("semana-4", "Cada semana", "Every week", "Juega el reto de cuatro semanas.", "Play four weekly challenges.", (r) => r.semanas >= 4),
  logro("nivel-5", "Especialista", "Specialist", "Llega al nivel 5 en una familia.", "Reach level 5 in one family.", (r) => nivel(r, 5) >= 1),
  logro("nivel-3-todas", "Equilibrio", "Balanced", "Llega al nivel 3 en las cinco familias.", "Reach level 3 in all five families.", (r) => nivel(r, 3) >= 5),
  logro("gatillo", "Gatillo", "Hair trigger", "Haz 80 puntos en Reacción.", "Score 80 points in Reaction.", puntosEn("reaccion", 80)),
  logro("elefante", "Memoria de elefante", "Elephant memory", "Haz 80 puntos en Secuencia o Cifras.", "Score 80 points in Sequence or Digits.", (r) => puntosEn("secuencia", 80)(r) || puntosEn("cifras", 80)(r)),
  logro("relojero", "Relojería", "Clockwork", "Haz 90 puntos en Pulso.", "Score 90 points in Pulse.", puntosEn("pulso", 90), true),
  logro("minimo", "Ni un toque de más", "Not one tap extra", "Resuelve Luces con los toques mínimos.", "Solve Lights in the fewest taps.", puntosEn("luces", 100), true),
  logro("maquina", "Más lista que la máquina", "Smarter than the machine", "Gana 6 seguidas en un triqui.", "Win 6 in a row at tic-tac-toe.", (r) => puntosEn("triqui", 100)(r) || puntosEn("triqui-infinito", 100)(r), true),
  logro("maraton", "Solo una más", "Just one more", "Juega 40 partidas en un día.", "Play 40 games in one day.", (r) => r.enUnDia >= 40, true),
  logro("buho", "Búho", "Night owl", "Juega antes de las 5 de la mañana.", "Play before 5 in the morning.", (r) => r.madrugada, true),
];

export interface Tema {
  clave: string;
  nombre: Texto;
  logro?: string;
}

export const TEMAS: Tema[] = [
  { clave: "base", nombre: { es: "Neuro", en: "Neuro" } },
  { clave: "arcilla", nombre: { es: "Arcilla", en: "Clay" }, logro: "doce-juegos" },
  { clave: "noche", nombre: { es: "Noche", en: "Night" }, logro: "racha-7" },
  { clave: "tablero", nombre: { es: "Tablero", en: "Board" }, logro: "nivel-5" },
  { clave: "tinta", nombre: { es: "Tinta", en: "Ink" }, logro: "rafaga-20" },
];
