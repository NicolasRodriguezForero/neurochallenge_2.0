import { crearAlmacen } from "./almacen";

export interface Ajustes {
  sonido: boolean;
  vibrar: boolean;
  quieto: boolean;
  tema: string;
  apodo: string;
}

const almacen = crearAlmacen<Ajustes>("nc-ajustes", {
  sonido: true,
  vibrar: true,
  quieto: false,
  tema: "base",
  apodo: "",
});

export const ajustes = almacen.leer;
export const useAjustes = almacen.useValor;

export function ajustar(cambio: Partial<Ajustes>) {
  almacen.cambiar((a) => ({ ...a, ...cambio }));
  aplicarAjustes();
}

/** Pasa a la página lo que depende del CSS. */
export function aplicarAjustes() {
  const raiz = document.documentElement;
  raiz.dataset.tema = ajustes().tema;
  raiz.classList.toggle("quieto", sinMovimiento());
}

export const sinMovimiento = () =>
  ajustes().quieto ||
  typeof window === "undefined" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
