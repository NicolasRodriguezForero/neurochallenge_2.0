import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import { VISTAS, colorDe } from "./catalogo";
import { t } from "./idioma";
import { afinar } from "./sonido";
import type { Definicion, Punto, Variante } from "./tipos";

interface Props {
  juego: Definicion;
  semilla: string;
  corta?: boolean;
  variante?: Variante;
  fantasma?: Punto[];
  terminar: (valor: number, recorrido: Punto[]) => void;
  children?: React.ReactNode;
}

/** El escenario con una partida en marcha. No guarda ni muestra resultados. */
export function Tablero({ juego, semilla, corta = false, variante, fantasma, terminar, children }: Props) {
  const Vista = VISTAS[juego.slug];
  const [texto, setTexto] = useState("");
  const recorrido = useRef<{ inicio: number; puntos: Punto[] }>({ inicio: 0, puntos: [] });
  const acabo = useRef(false);
  const escenario = useRef<HTMLDivElement>(null);
  useMemo(() => afinar(juego.familia), [juego.familia]);

  const registrar = useCallback((x: number, y: number) => {
    const r = recorrido.current;
    const ahora = performance.now();
    if (!r.puntos.length) r.inicio = ahora;
    const entre = (n: number) => Math.min(1000, Math.max(0, Math.round(n * 1000)));
    if (r.puntos.length < 600)
      r.puntos.push([Math.min(600_000, Math.round(ahora - r.inicio)), entre(x), entre(y)]);
  }, []);

  const fin = useCallback(
    (valor: number) => {
      if (acabo.current) return;
      acabo.current = true;
      const [min, max] = juego.limites;
      terminar(Math.min(max, Math.max(min, Math.round(valor))), recorrido.current.puntos);
    },
    [juego, terminar]
  );

  const alumbrar = (e: React.PointerEvent) => {
    const caja = escenario.current!.getBoundingClientRect();
    escenario.current!.style.setProperty("--mx", `${e.clientX - caja.left}px`);
    escenario.current!.style.setProperty("--my", `${e.clientY - caja.top}px`);
  };

  return (
    <div
      ref={escenario}
      className="escenario"
      style={{ "--color": colorDe(juego) } as React.CSSProperties}
      onPointerMoveCapture={variante === "oscuras" ? alumbrar : undefined}
      onPointerDownCapture={variante === "oscuras" ? alumbrar : undefined}
    >
      <p className="marcador" aria-live="off">{texto}</p>
      <div className={`capa ${variante === "espejo" ? "espejo" : ""}`}>
        <Suspense fallback={<p className="cargando">{t("Preparando el juego", "Getting the game ready")}</p>}>
          <Vista
            semilla={semilla}
            corta={corta}
            velocidad={variante === "doble" ? 2 : 1}
            espejo={variante === "espejo"}
            fantasma={fantasma}
            marcar={setTexto}
            registrar={registrar}
            terminar={fin}
          />
        </Suspense>
      </div>
      {variante === "oscuras" && <div className="oscuras" />}
      {children}
    </div>
  );
}
