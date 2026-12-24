import { useEffect, useRef, useState } from "react";
import { lugar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useCuadros, useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego, Punto } from "@/motor/tipos";
import { ANCHO, avanzar, camino, puntoDeControl, type Lugar } from "./logica";

const linea = (puntos: Lugar[]) => puntos.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
const MUESTREO = 90;
const PASO_TECLA = 2.2;

export default function Vista({ semilla, espejo, fantasma, marcar, registrar, terminar }: PropsJuego) {
  const [muestras] = useState(() => camino(semilla));
  const [avance, setAvance] = useState(0);
  const [agarrado, setAgarrado] = useState(false);
  const [salidas, setSalidas] = useState(0);
  const [rival, setRival] = useState<Punto | null>(null);
  const campo = useRef<SVGSVGElement>(null);
  const inicio = useRef(0);
  const ultimo = useRef(0);
  const cursor = useRef<Lugar>(muestras[0]);
  const reloj = useReloj();
  const final = muestras.length - 1;
  const listo = avance === final;

  useEffect(() => {
    marcar(`${Math.round((100 * avance) / final)} %`);
  }, [avance, final, marcar]);

  useCuadros(!!fantasma && !listo, () => {
    if (!inicio.current) return;
    const ms = performance.now() - inicio.current;
    setRival(fantasma!.filter(([cuando]) => cuando <= ms).at(-1) ?? fantasma![0]);
  });

  const mover = useUltima((p: Lugar) => {
    if (listo) return;
    const nuevo = avanzar(muestras, avance, p);
    if (nuevo === "fuera") {
      const vuelta = puntoDeControl(muestras, avance);
      setAgarrado(false);
      setAvance(vuelta);
      setSalidas(salidas + 1);
      cursor.current = muestras[vuelta];
      return sonar("mal");
    }
    const ahora = performance.now();
    if (!inicio.current) inicio.current = ahora;
    if (ahora - ultimo.current > MUESTREO || nuevo === final) {
      registrar(p.x / 100, p.y / 100);
      ultimo.current = ahora;
    }
    if (nuevo > avance) {
      if (Math.floor((nuevo * 8) / final) > Math.floor((avance * 8) / final))
        sonar("bien", Math.floor((nuevo * 8) / final));
      setAvance(nuevo);
    }
    if (nuevo === final) {
      const ms = ahora - inicio.current;
      reloj.luego(350, () => terminar(ms));
    }
  });

  const punto = (e: React.PointerEvent): Lugar => {
    const { x, y } = lugar(e, campo.current!, espejo);
    return { x: x * 100, y: y * 100 };
  };
  const aqui = muestras[avance];

  // Con flechas se mueve un cursor propio: el juego no exige arrastrar
  const alPulsar = useUltima((e: KeyboardEvent) => {
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [espejo ? 1 : -1, 0], ArrowRight: [espejo ? -1 : 1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    cursor.current = { x: cursor.current.x + d[0] * PASO_TECLA, y: cursor.current.y + d[1] * PASO_TECLA };
    mover(cursor.current);
  });
  useEffect(() => {
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [alPulsar]);

  return (
    <div className="campo-cuadrado">
      <svg
        ref={campo}
        viewBox="0 0 100 100"
        className="lleno"
        style={{ touchAction: "none", overflow: "visible" }}
        role="application"
        aria-label={t("Camino. Usa el dedo, el ratón o las flechas.", "Path. Use your finger, mouse or arrow keys.")}
        onPointerDown={(e) => {
          const p = punto(e);
          if (Math.hypot(p.x - aqui.x, p.y - aqui.y) > ANCHO) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setAgarrado(true);
          mover(p);
        }}
        onPointerMove={(e) => agarrado && mover(punto(e))}
        onPointerUp={() => setAgarrado(false)}
        onPointerCancel={() => setAgarrado(false)}
      >
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={linea(muestras)} stroke="var(--borde)" strokeWidth={ANCHO} />
          <path d={linea(muestras.slice(0, avance + 1))} stroke="var(--color)" strokeWidth={ANCHO * 0.5} />
        </g>
        <circle cx={muestras[final].x} cy={muestras[final].y} r="4" fill="none" stroke="var(--texto)" strokeWidth="1.5" />
        {rival && <circle cx={rival[1] / 10} cy={rival[2] / 10} r="3.4" fill="none" stroke="var(--suave)" strokeWidth="1.2" strokeDasharray="2 1.4" />}
        <circle cx={aqui.x} cy={aqui.y} r={agarrado ? 3.6 : 4.8} fill="var(--texto)" className={agarrado ? "" : "d-titila"} />
      </svg>
      {!agarrado && !listo && (
        <p className="nota" style={{ position: "absolute", bottom: -34, left: 0, right: 0, textAlign: "center", pointerEvents: "none" }}>
          {salidas ? t("Te saliste. Retoma desde el punto.", "You left the path. Pick up from the dot.") : t("Arrastra desde el punto blanco.", "Drag from the white dot.")}
        </p>
      )}
    </div>
  );
}
