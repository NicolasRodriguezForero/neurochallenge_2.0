import { useSyncExternalStore } from "react";

/** Estado guardado en el navegador, compartido entre componentes. */
export function crearAlmacen<T>(clave: string, inicial: T) {
  const oyentes = new Set<() => void>();
  let valor = inicial;
  try {
    const guardado = localStorage.getItem(clave);
    if (guardado) valor = JSON.parse(guardado) as T;
  } catch {
    // sin almacenamiento (modo privado o pruebas) se juega igual, sin guardar
  }
  if (typeof window !== "undefined")
    window.addEventListener("storage", (e) => {
      if (e.key !== clave || !e.newValue) return;
      valor = JSON.parse(e.newValue) as T;
      oyentes.forEach((avisar) => avisar());
    });

  const leer = () => valor;
  const cambiar = (cambio: (actual: T) => T) => {
    valor = cambio(valor);
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // cuota llena o bloqueada: el valor sigue en memoria
    }
    oyentes.forEach((avisar) => avisar());
  };
  const useValor = () =>
    useSyncExternalStore((avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    }, leer, leer);

  return { leer, cambiar, useValor };
}
