import { useEffect, useMemo, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { INICIO, numeroDe, tiempoVisible } from "./logica";

const VIDAS = 2;

export default function Vista({ semilla, velocidad, marcar, terminar }: PropsJuego) {
  const [largo, setLargo] = useState(INICIO);
  const [intento, setIntento] = useState(0);
  const [mejor, setMejor] = useState(0);
  const [escrito, setEscrito] = useState("");
  const [fase, setFase] = useState<"mira" | "escribe" | "bien" | "mal">("mira");
  const numero = useMemo(() => numeroDe(semilla, largo, intento), [semilla, largo, intento]);
  const reloj = useReloj();

  useEffect(() => {
    marcar(t(`${largo} cifras`, `${largo} digits`));
  }, [largo, marcar]);

  useEffect(() => {
    if (fase !== "mira") return;
    reloj.luego(tiempoVisible(largo, velocidad), () => setFase("escribe"));
    return reloj.cancelar;
  }, [fase, largo, velocidad, reloj]);

  function escribir(cifra: string) {
    if (fase !== "escribe") return;
    const nuevo = escrito + cifra;
    setEscrito(nuevo);
    sonar("toque", Number(cifra) % 8);
    if (nuevo.length < largo) return;
    const bien = nuevo === numero;
    sonar(bien ? "bien" : "mal", largo - INICIO);
    setFase(bien ? "bien" : "mal");
    if (bien) setMejor(largo);
    reloj.luego(bien ? 500 : 1500, () => {
      if (!bien && intento + 1 === VIDAS) return terminar(mejor);
      if (bien) setLargo(largo + 1);
      else setIntento(intento + 1);
      setEscrito("");
      setFase("mira");
    });
  }

  const alPulsar = useUltima((e: KeyboardEvent) => {
    if (/^\d$/.test(e.key)) escribir(e.key);
    else if (e.key === "Backspace" && fase === "escribe") setEscrito(escrito.slice(0, -1));
  });
  useEffect(() => {
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [alPulsar]);

  const muestra = fase === "mira" ? numero : fase === "mal" ? numero : escrito.padEnd(largo, "·");
  return (
    <>
      <Vidas quedan={VIDAS - intento - (fase === "mal" ? 1 : 0)} total={VIDAS} />
      <div className="columna">
        <div style={{ textAlign: "center" }} aria-live="polite">
          <p className="grande" style={{ fontSize: `clamp(1.6rem, ${Math.min(16, 78 / largo)}vw, 5.4rem)`, color: fase === "bien" ? "var(--color)" : fase === "mal" ? "var(--espera)" : undefined }}>
            {muestra}
          </p>
          <p className="nota">
            {fase === "mira" ? t("Recuérdalo", "Remember it") : fase === "mal" ? t(`Escribiste ${escrito}`, `You typed ${escrito}`) : fase === "bien" ? t("Bien", "Right") : t("Escríbelo", "Type it")}
          </p>
        </div>
        <div className="teclado" style={{ visibility: fase === "mira" ? "hidden" : "visible" }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button key={n} className="tecla" {...alTocar(() => escribir(String(n)))}>{n}</button>
          ))}
          <span />
          <button className="tecla" {...alTocar(() => escribir("0"))}>0</button>
          <button className="tecla" aria-label={t("Borrar", "Delete")} {...alTocar(() => fase === "escribe" && setEscrito(escrito.slice(0, -1)))}>⌫</button>
        </div>
      </div>
    </>
  );
}
