import { afterEach, expect, test, vi } from "vitest";

afterEach(() => vi.unstubAllGlobals());

async function abrir(guardado: string | null) {
  vi.resetModules();
  vi.stubGlobal("localStorage", { getItem: () => guardado });
  vi.stubGlobal("navigator", { language: "en-US" });
  return (await import("./idioma")).idiomaActual();
}

test("abre en español aunque el navegador esté en inglés", async () => {
  expect(await abrir(null)).toBe("es");
});

test("respeta el idioma que la persona eligió", async () => {
  expect(await abrir("en")).toBe("en");
});
