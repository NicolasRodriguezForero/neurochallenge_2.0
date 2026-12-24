import { useCallback, useEffect, useMemo, useRef } from "react";

/** Siempre la última versión de una función, sin volver a disparar efectos. */
export function useUltima<A extends unknown[], R>(funcion: (...a: A) => R) {
  const ref = useRef(funcion);
  useEffect(() => {
    ref.current = funcion;
  });
  return useCallback((...a: A) => ref.current(...a), []);
}

/** Temporizadores que se cancelan solos al salir del juego. */
export function useReloj() {
  const activos = useRef(new Set<number>());
  const reloj = useMemo(
    () => ({
      luego(ms: number, accion: () => void) {
        const id = window.setTimeout(() => {
          activos.current.delete(id);
          accion();
        }, ms);
        activos.current.add(id);
        return id;
      },
      cancelar() {
        activos.current.forEach(clearTimeout);
        activos.current.clear();
      },
    }),
    []
  );
  useEffect(() => reloj.cancelar, [reloj]);
  return reloj;
}

/** Llama en cada cuadro con el tiempo total y el transcurrido, en ms. */
export function useCuadros(activo: boolean, dibujar: (total: number, paso: number) => void) {
  const ultima = useUltima(dibujar);
  useEffect(() => {
    if (!activo) return;
    let id = 0;
    let inicio = 0;
    let antes = 0;
    const cuadro = (ahora: number) => {
      inicio ||= ahora;
      // Al volver de otra pestaña el salto se limita: nada atraviesa paredes
      ultima(ahora - inicio, Math.min(50, antes ? ahora - antes : 0));
      antes = ahora;
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [activo, ultima]);
}

/** Cuenta regresiva en segundos. */
export function useContrarreloj(
  segundos: number,
  marcar: (texto: string) => void,
  alAcabar: () => void
) {
  const avisar = useUltima(marcar);
  const acabar = useUltima(alAcabar);
  useEffect(() => {
    const fin = performance.now() + segundos * 1000;
    let antes = -1;
    const id = window.setInterval(() => {
      const quedan = Math.max(0, Math.ceil((fin - performance.now()) / 1000));
      if (quedan !== antes) avisar(`${(antes = quedan)} s`);
      if (performance.now() >= fin) {
        clearInterval(id);
        acabar();
      }
    }, 100);
    return () => clearInterval(id);
  }, [segundos, avisar, acabar]);
}
