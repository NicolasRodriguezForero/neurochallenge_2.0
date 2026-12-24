import { expect, test } from "vitest";
import { serie, tiempoDe } from "./logica";

const slugs = Object.keys(import.meta.glob("../../juegos/*/Micro.tsx"));

test("hay al menos 12 microjuegos", () => {
  expect(slugs.length).toBeGreaterThanOrEqual(12);
});

test("salen todos antes de repetir y nunca dos iguales seguidos", () => {
  const lista = serie("s", slugs, 300);
  expect(new Set(lista.slice(0, slugs.length)).size).toBe(slugs.length);
  lista.forEach((slug, i) => expect(slug).not.toBe(lista[i + 1]));
});

test("cada vez hay menos tiempo, con un mínimo", () => {
  expect(tiempoDe(0)).toBe(5000);
  expect(tiempoDe(10)).toBeLessThan(tiempoDe(5));
  expect(tiempoDe(500)).toBe(2000);
});
