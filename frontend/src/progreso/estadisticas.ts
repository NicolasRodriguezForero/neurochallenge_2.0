import { FAMILIAS, JUEGOS, juegoDe, sumarDias } from "@/motor/catalogo";
import { esMejor, mejorDe, puntos } from "@/motor/puntaje";
import type { Familia } from "@/motor/tipos";
import rafaga from "@/modos/rafaga/definicion";
import { deJuego, type Partida } from "./partidas";

/** Fechas con los tres juegos de la ronda terminados. */
export function rondasCompletas(lista: Partida[]) {
  const porDia = new Map<string, Set<string>>();
  for (const p of lista)
    if (p.modo === "diaria" && p.fecha)
      porDia.set(p.fecha, (porDia.get(p.fecha) ?? new Set()).add(p.juego));
  return new Set([...porDia].filter(([, juegos]) => juegos.size >= 3).map(([dia]) => dia));
}

/**
 * Días seguidos con ronda. Se perdona uno cada siete días: el día perdonado no
 * suma, pero no rompe la racha. Hoy sin jugar todavía no cuenta como falta.
 */
export function racha(dias: Set<string>, hoy: string) {
  let cuenta = 0;
  let dia = dias.has(hoy) ? hoy : sumarDias(hoy, -1);
  let perdonado: string | null = null;
  let graciaUsada = false;
  while (true) {
    if (dias.has(dia)) cuenta++;
    else {
      const hayGracia = !perdonado || dia <= sumarDias(perdonado, -7);
      if (!hayGracia || !dias.has(sumarDias(dia, -1))) break;
      perdonado = dia;
      graciaUsada ||= dia > sumarDias(hoy, -7);
    }
    dia = sumarDias(dia, -1);
  }
  return { dias: cuenta, graciaUsada };
}

/** La racha más larga que ha habido. */
export function mejorRacha(dias: Set<string>) {
  return Math.max(0, ...[...dias].map((dia) => racha(dias, dia).dias));
}

/** Experiencia: jugar suma, jugar bien suma más y superarse suma aparte. */
export function experiencia(lista: Partida[]) {
  const xp = Object.fromEntries(Object.keys(FAMILIAS).map((f) => [f, 0])) as Record<Familia, number>;
  const mejores = new Map<string, number>();
  for (const p of lista) {
    const juego = juegoDe(p.juego);
    if (!juego) continue;
    const antes = mejores.get(p.juego);
    const supera = antes !== undefined && p.modo !== "semana" && esMejor(juego, p.valor, antes);
    if (p.modo !== "semana" && (antes === undefined || supera)) mejores.set(p.juego, p.valor);
    xp[juego.familia] += 10 + Math.round(puntos(juego, p.valor) / 10) + (supera ? 25 : 0);
  }
  return xp;
}

const BASE = 40;
export const nivelDe = (xp: number) => Math.floor(Math.sqrt(xp / BASE)) + 1;
/** Avance de 0 a 1 hacia el siguiente nivel. */
export function avanceDe(xp: number) {
  const n = nivelDe(xp);
  const [desde, hasta] = [BASE * (n - 1) ** 2, BASE * n ** 2];
  return (xp - desde) / (hasta - desde);
}

export interface Resumen {
  partidas: number;
  rondas: number;
  racha: number;
  /** Juegos distintos probados. */
  juegos: number;
  /** Mejores puntos de cada juego, de 0 a 100. */
  mejores: Record<string, number>;
  mejorRonda: number;
  rafaga: number;
  retos: number;
  semanas: number;
  /** Partidas en el día con más partidas. */
  enUnDia: number;
  madrugada: boolean;
  niveles: Record<Familia, number>;
}

export function resumir(lista: Partida[]): Resumen {
  const dias = rondasCompletas(lista);
  const mejores: Record<string, number> = {};
  for (const j of JUEGOS) {
    const valores = deJuego(lista, j.slug).map((p) => p.valor);
    if (valores.length) mejores[j.slug] = puntos(j, mejorDe(j, valores));
  }
  const porDia = new Map<string, number>();
  for (const p of lista) {
    const dia = p.creada.slice(0, 10);
    porDia.set(dia, (porDia.get(dia) ?? 0) + 1);
  }
  const rafagas = deJuego(lista, rafaga.slug).map((p) => p.valor);
  const xp = experiencia(lista);
  return {
    partidas: lista.length,
    rondas: dias.size,
    racha: mejorRacha(dias),
    juegos: Object.keys(mejores).length,
    mejores,
    mejorRonda: Math.max(0, ...[...dias].map((dia) => totalDeRonda(lista, dia))),
    rafaga: Math.max(0, ...rafagas),
    retos: lista.filter((p) => p.modo === "reto").length,
    semanas: new Set(lista.filter((p) => p.modo === "semana").map((p) => p.fecha)).size,
    enUnDia: Math.max(0, ...porDia.values()),
    madrugada: lista.some((p) => new Date(p.creada).getHours() < 5),
    niveles: Object.fromEntries(
      Object.entries(xp).map(([f, x]) => [f, nivelDe(x)])
    ) as Record<Familia, number>,
  };
}

/** Promedio de los tres juegos, de 0 a 100. */
export function totalDeRonda(lista: Partida[], fecha: string) {
  const primeros = new Map<string, number>();
  for (const p of lista)
    if (p.modo === "diaria" && p.fecha === fecha && !primeros.has(p.juego) && juegoDe(p.juego))
      primeros.set(p.juego, puntos(juegoDe(p.juego)!, p.valor));
  return Math.round([...primeros.values()].reduce((s, v) => s + v, 0) / 3);
}
