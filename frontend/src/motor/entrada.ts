import type { Entrada } from "./tipos";

let actual: Entrada =
  typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches
    ? "tactil"
    : "raton";

/** Con qué se está jugando. Los tiempos con dedo y con ratón no se comparan entre sí. */
export const entradaActual = () => actual;

if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (e) => (actual = e.pointerType === "mouse" ? "raton" : "tactil"),
    true
  );
  window.addEventListener("keydown", () => (actual = "teclado"), true);
}

/** Entrada para comparar en rankings: el teclado comparte tabla con el ratón. */
export const entradaDeRanking = () => (actual === "tactil" ? "tactil" : "raton");

/**
 * Responde al bajar el dedo, sin esperar a que se levante. El clic solo atiende
 * al teclado y a los lectores de pantalla, que no generan pointerdown.
 */
export const alTocar = (accion: (e: React.SyntheticEvent) => void) => ({
  onPointerDown: (e: React.PointerEvent) => {
    if (e.button === 0) accion(e);
  },
  onClick: (e: React.MouseEvent) => {
    if (e.detail === 0) accion(e);
  },
});

/** Posición de 0 a 1 dentro del elemento, corregida si el escenario está en espejo. */
export function lugar(
  e: { clientX: number; clientY: number },
  elemento: Element,
  espejo = false
) {
  const caja = elemento.getBoundingClientRect();
  const x = (e.clientX - caja.left) / caja.width;
  return { x: espejo ? 1 - x : x, y: (e.clientY - caja.top) / caja.height };
}
