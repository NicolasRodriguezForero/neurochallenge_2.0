import { describe, expect, test } from "vitest";
import { rondaDe } from "@/motor/catalogo";
import { avanceDe, experiencia, mejorRacha, nivelDe, racha, resumir, rondasCompletas, totalDeRonda } from "./estadisticas";
import { LOGROS, TEMAS } from "./logros";
import type { Partida } from "./partidas";

const dias = (...n: number[]) => new Set(n.map((d) => `2027-01-${String(d).padStart(2, "0")}`));
const HOY = "2027-01-20";

const partida = (datos: Partial<Partida>): Partida => ({
  id: Math.random().toString(), juego: "reaccion", modo: "practica", valor: 300, fecha: null,
  entrada: "raton", creada: "2027-01-20T15:00:00Z", ...datos,
});

describe("racha", () => {
  test("cuenta los días seguidos", () => {
    expect(racha(dias(18, 19, 20), HOY).dias).toBe(3);
    expect(racha(dias(18, 19), HOY).dias).toBe(2);
    expect(racha(dias(), HOY).dias).toBe(0);
  });
  test("perdona un día y no lo suma", () => {
    expect(racha(dias(16, 17, 19, 20), HOY)).toEqual({ dias: 4, graciaUsada: true });
    expect(racha(dias(17, 18), HOY).dias).toBe(2);
  });
  test("no perdona dos días en la misma semana ni dos seguidos", () => {
    expect(racha(dias(14, 16, 18, 19, 20), HOY).dias).toBe(4);
    expect(racha(dias(16, 17), HOY).dias).toBe(0);
  });
  test("vuelve a perdonar una semana después", () => {
    expect(racha(dias(9, 10, 12, 13, 14, 15, 16, 17, 18, 20), HOY).dias).toBe(10);
  });
  test("recuerda la más larga", () => {
    expect(mejorRacha(dias(1, 2, 3, 4, 20))).toBe(4);
  });
});

test("una ronda cuenta con sus tres juegos y solo el primer resultado", () => {
  const juegos = rondaDe(HOY);
  const lista = juegos.map((j) => partida({ juego: j.slug, modo: "diaria", fecha: HOY, valor: j.escala[1] }));
  expect(rondasCompletas(lista.slice(0, 2)).size).toBe(0);
  expect(rondasCompletas(lista).has(HOY)).toBe(true);
  expect(totalDeRonda([...lista, partida({ juego: juegos[0].slug, modo: "diaria", fecha: HOY, valor: juegos[0].escala[0] })], HOY)).toBe(100);
});

test("superarse da más experiencia que repetir", () => {
  const repite = experiencia([partida({ valor: 300 }), partida({ valor: 300 })]).reflejos;
  const mejora = experiencia([partida({ valor: 301 }), partida({ valor: 300 })]).reflejos;
  expect(mejora).toBeGreaterThan(repite);
  expect([nivelDe(0), nivelDe(40), nivelDe(159), nivelDe(160)]).toEqual([1, 2, 2, 3]);
  expect(avanceDe(100)).toBeCloseTo(0.5);
});

test("hay 30 logros distintos y ninguno viene regalado", () => {
  expect(new Set(LOGROS.map((l) => l.clave)).size).toBe(30);
  const nadie = resumir([]);
  expect(LOGROS.filter((l) => l.cumple(nadie))).toEqual([]);
  for (const t of TEMAS) if (t.logro) expect(LOGROS.map((l) => l.clave)).toContain(t.logro);
});
