import { useEffect, useMemo, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { CASILLAS, COLUMNAS, INICIO, lugares, MAXIMO } from "./logica";

const VIDAS = 2;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [cuantos, setCuantos] = useState(INICIO);
  const [intento, setIntento] = useState(0);
  const [vidas, setVidas] = useState(VIDAS);
  const [mejor, setMejor] = useState(0);
  const [sigue, setSigue] = useState(1);
  const [mala, setMala] = useState<number | null>(null);
  const sitios = useMemo(() => lugares(`${semilla}:${intento}`, cuantos), [semilla, intento, cuantos]);
  const reloj = useReloj();

  useEffect(() => {
    marcar(t(`${cuantos} números`, `${cuantos} numbers`));
  }, [cuantos, marcar]);

  function tocar(casilla: number) {
    if (mala !== null || sigue > cuantos) return;
    const numero = sitios.indexOf(casilla) + 1;
    if (numero === sigue) {
      sonar("bien", sigue - 1);
      setSigue(sigue + 1);
      if (sigue < cuantos) return;
      setMejor(cuantos);
      return reloj.luego(400, () => {
        if (cuantos === MAXIMO) return terminar(cuantos);
        setSigue(1);
        setCuantos(cuantos + 1);
      });
    }
    sonar("mal");
    setMala(casilla);
    setVidas(vidas - 1);
    reloj.luego(1300, () => {
      if (vidas === 1) return terminar(mejor);
      setMala(null);
      setSigue(1);
      setIntento(intento + 1);
    });
  }

  return (
    <>
      <Vidas quedan={vidas} total={VIDAS} />
      <div className="centro">
        <div className="rejilla" style={{ "--lado": COLUMNAS } as React.CSSProperties}>
          {Array.from({ length: CASILLAS }, (_, i) => {
            const numero = sitios.indexOf(i) + 1;
            if (!numero || numero < sigue) return <span key={i} className="casilla oculta" />;
            const tapado = sigue > 1 && mala === null;
            return (
              <button
                key={`${cuantos}-${intento}-${i}`}
                className={`casilla ${tapado ? "on" : ""} ${mala === i ? "mal" : ""}`}
                aria-label={tapado ? t("Tapado", "Hidden") : String(numero)}
                {...alTocar(() => tocar(i))}
              >
                {tapado || mala === i ? "" : numero}
              </button>
            );
          })}
        </div>
        <p className="nota">
          {mala !== null
            ? t(`Seguía el ${sigue}`, `Next was ${sigue}`)
            : sigue === 1
              ? t("Tómate tu tiempo. Al tocar el 1 se tapan.", "Take your time. They hide when you tap 1.")
              : " "}
        </p>
      </div>
    </>
  );
}
