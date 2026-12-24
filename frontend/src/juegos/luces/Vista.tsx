import { useEffect, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { LADO, tableroDe, TABLEROS, tocar as aplicar } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [n, setN] = useState(0);
  const [tablero, setTablero] = useState(() => tableroDe(semilla, 0));
  const [toques, setToques] = useState(0);
  const [resuelto, setResuelto] = useState(false);
  const reloj = useReloj();

  useEffect(() => {
    marcar(`${t("Tablero", "Board")} ${n + 1} / ${TABLEROS.length} · ${t("toques", "taps")} ${toques}`);
  }, [n, toques, marcar]);

  function tocar(i: number) {
    if (resuelto) return;
    const nuevo = aplicar(tablero, i);
    setTablero(nuevo);
    setToques(toques + 1);
    sonar("toque", nuevo.filter((luz) => !luz).length);
    if (nuevo.some(Boolean)) return;
    setResuelto(true);
    sonar("bien", n + 3);
    reloj.luego(700, () => {
      if (n + 1 === TABLEROS.length) return terminar(toques + 1);
      setTablero(tableroDe(semilla, n + 1));
      setN(n + 1);
      setResuelto(false);
    });
  }

  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": LADO } as React.CSSProperties}>
        {tablero.map((luz, i) => (
          <button
            key={i}
            className={`casilla ${luz ? "on" : ""}`}
            aria-label={`${t("Luz", "Light")} ${i + 1}: ${luz ? t("encendida", "on") : t("apagada", "off")}`}
            {...alTocar(() => tocar(i))}
          />
        ))}
      </div>
      <p className="nota">{t(`Se puede en ${TABLEROS[n]} toques.`, `It can be done in ${TABLEROS[n]} taps.`)}</p>
    </div>
  );
}
