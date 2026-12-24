import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { duraciones, errorDe, puntuar } from "./logica";

/* Es la medida del juego, así que se mueve también con movimiento reducido. */
export default function Vista({ semilla, velocidad, marcar, terminar }: PropsJuego) {
  const [tiempos] = useState(() => duraciones(semilla, velocidad));
  const [errores, setErrores] = useState<number[]>([]);
  const [quieto, setQuieto] = useState(false);
  const anillo = useRef<HTMLDivElement>(null);
  const animacion = useRef<Animation>(null);
  const reloj = useReloj();
  const ronda = errores.length - (quieto ? 1 : 0);
  const duracion = tiempos[Math.min(ronda, tiempos.length - 1)];

  useEffect(() => {
    marcar(t(`${ronda + 1} de ${tiempos.length}`, `${ronda + 1} of ${tiempos.length}`));
  }, [ronda, tiempos.length, marcar]);

  useEffect(() => {
    if (quieto) return;
    // Escala de 3 a 0 en una vez y media la duración: pasa por 1 justo en la marca
    const a = anillo.current!.animate(
      { transform: ["scale(3)", "scale(0)"] },
      { duration: duracion * 1.5, fill: "both" }
    );
    animacion.current = a;
    a.onfinish = () => detener(duracion * 1.5);
    return () => {
      a.onfinish = null;
      if (a.playState !== "paused") a.cancel();
    };
    // Una animación por ronda; detener() lee la ronda actual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ronda, quieto]);

  function detener(tiempo: number) {
    const lista = [...errores, errorDe(tiempo, duracion)];
    setErrores(lista);
    setQuieto(true);
    sonar(Math.abs(lista.at(-1)!) < 80 ? "bien" : "toque", lista.length);
    reloj.luego(850, () => {
      if (lista.length === tiempos.length) terminar(puntuar(lista));
      else {
        animacion.current?.cancel();
        setQuieto(false);
      }
    });
  }

  function tocar(e: React.SyntheticEvent) {
    const a = animacion.current;
    if (quieto || !a) return;
    // startTime y timeStamp usan el mismo reloj: mide el toque, no el último cuadro
    const tiempo = a.startTime === null ? Number(a.currentTime ?? 0) : e.timeStamp - Number(a.startTime);
    a.pause();
    a.onfinish = null;
    a.currentTime = tiempo;
    detener(Math.max(0, tiempo));
  }

  const error = Math.round(errores.at(-1) ?? 0);
  return (
    <button className="lleno" aria-label={t("Detener el anillo", "Stop the ring")} {...alTocar(tocar)}>
      <div className="anillo meta" />
      <div ref={anillo} className="anillo" />
      <span className="nota" style={{ position: "absolute", bottom: 24, left: 0, right: 0 }} aria-live="polite">
        {quieto
          ? Math.abs(error) < 12
            ? t("Exacto", "Exact")
            : error < 0
              ? t(`${-error} ms antes`, `${-error} ms early`)
              : t(`${error} ms después`, `${error} ms late`)
          : t("Toca cuando los dos anillos coincidan.", "Tap when both rings meet.")}
      </span>
    </button>
  );
}
