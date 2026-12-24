import { useEffect, useMemo, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { decimal, t } from "@/motor/idioma";
import { useCuadros, useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { mover, tableroDe, TABLEROS } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [n, setN] = useState(0);
  const tablero = useMemo(() => tableroDe(semilla, n), [semilla, n]);
  const [linea, setLinea] = useState(() => [tablero.ruta[0]]);
  const [listo, setListo] = useState(false);
  const inicio = useRef(0);
  const arrastra = useRef(false);
  const reloj = useReloj();

  useEffect(() => {
    inicio.current = performance.now();
    const soltar = () => (arrastra.current = false);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, []);
  useCuadros(!listo || n + 1 < TABLEROS.length, () =>
    marcar(`${n + 1} / ${TABLEROS.length} · ${decimal((performance.now() - inicio.current) / 1000, 0)} s`)
  );

  function ir(i: number) {
    if (listo) return;
    const nueva = mover(tablero, linea, i);
    if (nueva === linea || nueva.length === linea.length) return;
    sonar("toque", Math.min(9, Math.floor((nueva.length * 9) / tablero.ruta.length)));
    setLinea(nueva);
    if (nueva.length < tablero.ruta.length) return;
    setListo(true);
    sonar("bien", n + 4);
    const ms = performance.now() - inicio.current;
    reloj.luego(600, () => {
      if (n + 1 === TABLEROS.length) return terminar(ms);
      setLinea([tableroDe(semilla, n + 1).ruta[0]]);
      setN(n + 1);
      setListo(false);
    });
  }

  function alMover(e: React.PointerEvent) {
    if (!arrastra.current) return;
    // Con el dedo, el navegador sigue avisando a la casilla donde empezó
    const casilla = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-casilla]");
    if (casilla) ir(Number(casilla.dataset.casilla));
  }

  const { lado } = tablero;
  const centro = (i: number) => `${((i % lado) + 0.5) * 100} ${(Math.floor(i / lado) + 0.5) * 100}`;
  return (
    <div className="centro">
      <div
        className="rejilla"
        style={{ "--lado": lado, position: "relative", gap: 0, touchAction: "none" } as React.CSSProperties}
        onPointerMove={alMover}
      >
        {Array.from({ length: lado * lado }, (_, i) =>
          tablero.ruta.includes(i) ? (
            <button
              key={`${n}-${i}`}
              data-casilla={i}
              className="casilla"
              style={{ transform: "scale(.9)", background: linea.includes(i) ? "var(--linea)" : undefined }}
              aria-label={`${t("Casilla", "Tile")} ${i + 1}${linea.includes(i) ? t(", cubierta", ", covered") : ""}`}
              {...alTocar(() => {
                arrastra.current = true;
                ir(i);
              })}
            />
          ) : (
            <span key={`${n}-${i}`} />
          )
        )}
        <svg viewBox={`0 0 ${lado * 100} ${lado * 100}`} className="lleno" style={{ pointerEvents: "none" }} fill="none" stroke="var(--color)" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${linea.map(centro).join("L")}`} />
          <circle cx={centro(tablero.ruta[0]).split(" ")[0]} cy={centro(tablero.ruta[0]).split(" ")[1]} r="22" fill="var(--color)" strokeWidth="0" />
        </svg>
      </div>
      <div className="acciones" style={{ justifyContent: "center" }}>
        <button className="boton liso" onClick={() => !listo && setLinea([tablero.ruta[0]])}>{t("Borrar la línea", "Clear the line")}</button>
      </div>
    </div>
  );
}
