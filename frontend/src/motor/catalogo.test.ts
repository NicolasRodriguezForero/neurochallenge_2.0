import { expect, test } from "vitest";
import rafaga from "@/modos/rafaga/definicion";
import { crearAzar } from "./azar";
import { JUEGOS, retoDeLaSemana, rondaDe } from "./catalogo";
import { puntos } from "./puntaje";

const archivos = Object.keys(import.meta.glob("../juegos/*/*"));

test("cada juego tiene definición, lógica y vista", () => {
  expect(JUEGOS).toHaveLength(24);
  for (const { slug } of JUEGOS)
    for (const archivo of ["definicion.ts", "logica.ts", "Vista.tsx"])
      expect(archivos).toContain(`../juegos/${slug}/${archivo}`);
});

test("cada juego explica cómo se juega", () => {
  for (const j of JUEGOS) {
    expect(j.pasos.length, j.slug).toBeGreaterThanOrEqual(2);
    expect(j.pasos.length, j.slug).toBeLessThanOrEqual(3);
    for (const texto of [...j.pasos, j.termina]) expect(texto.es && texto.en, j.slug).toBeTruthy();
  }
});

test("las definiciones son coherentes", () => {
  for (const j of JUEGOS) {
    const [peor, mejor] = j.escala;
    expect(peor < mejor, j.slug).toBe(!j.menorEsMejor);
    expect(j.limites[0], j.slug).toBeLessThanOrEqual(Math.min(peor, mejor));
    expect(j.limites[1], j.slug).toBeGreaterThanOrEqual(Math.max(peor, mejor));
  }
});

// Con `npm test -- -u` se actualiza la copia del backend tras cambiar una definición
test("el catálogo del backend está al día", async () => {
  const copia: Record<string, object> = Object.fromEntries(
    JUEGOS.map((j) => [
      j.slug,
      {
        nombre: j.nombre.es,
        familia: j.familia,
        unidad: j.unidad.es,
        menorEsMejor: j.menorEsMejor,
        escala: j.escala,
        limites: j.limites,
        duracionMinima: j.duracionMinima,
        diaria: j.diaria,
        sala: j.sala,
        variantes: j.variantes,
      },
    ])
  );
  const { slug, nombre, unidad, ...reglas } = rafaga;
  copia[slug] = {
    nombre: nombre.es,
    familia: "modo",
    unidad: unidad.es,
    ...reglas,
    diaria: false,
    sala: false,
    variantes: [],
  };
  await expect(JSON.stringify(copia, null, 2) + "\n").toMatchFileSnapshot(
    "../../../backend/app/juegos.json"
  );
});

// backend/tests/test_catalogo.py espera los mismos valores
test("azar, ronda y semana coinciden con el backend", () => {
  const azar = crearAzar("2027-01-04:reaccion");
  expect([azar(), azar(), azar()].map((n) => Math.floor(n * 1e6))).toMatchInlineSnapshot(`
    [
      101659,
      707708,
      69123,
    ]
  `);
  expect(rondaDe("2027-01-04").map((j) => j.slug)).toMatchInlineSnapshot(`
    [
      "el-distinto",
      "balanza",
      "falsa-alarma",
    ]
  `);
  expect(rondaDe("2027-02-28").map((j) => j.slug)).toMatchInlineSnapshot(`
    [
      "punteria",
      "cuadricula",
      "reaccion",
    ]
  `);
  const { juego, variante } = retoDeLaSemana("2027-01-06");
  expect(`${juego.slug}/${variante}`).toMatchInlineSnapshot(`"punteria/oscuras"`);
});

test("la ronda siempre trae tres familias distintas", () => {
  for (let dia = 1; dia <= 28; dia++) {
    const ronda = rondaDe(`2027-02-${String(dia).padStart(2, "0")}`);
    expect(new Set(ronda.map((j) => j.familia)).size).toBe(3);
  }
});

test("los puntos van de 0 a 100", () => {
  expect(puntos({ escala: [500, 180] }, 500)).toBe(0);
  expect(puntos({ escala: [500, 180] }, 340)).toBe(50);
  expect(puntos({ escala: [500, 180] }, 90)).toBe(100);
});
