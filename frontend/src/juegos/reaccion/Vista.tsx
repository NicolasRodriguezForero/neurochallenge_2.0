import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { mediana } from "@/motor/puntaje";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { esperas } from "./logica";

/** Por debajo de esto nadie reacciona: tocó por adivinar. */
const LIMITE_HUMANO = 100;

export default function Vista({ semilla, corta, marcar, terminar }: PropsJuego) {
  const total = corta ? 3 : 5;
  const [pausas] = useState(() => esperas(semilla));
  const [fase, setFase] = useState<"espera" | "ya" | "midio" | "pronto">("espera");
  const [tiempos, setTiempos] = useState<number[]>([]);
  const [intento, setIntento] = useState(0);
  const cambio = useRef(0);
  const reloj = useReloj();

  useEffect(() => {
    marcar(t(`${tiempos.length} de ${total}`, `${tiempos.length} of ${total}`));
  }, [tiempos.length, total, marcar]);

  useEffect(() => {
    cambio.current = 0;
    setFase("espera");
    reloj.luego(pausas[intento % pausas.length], () => setFase("ya"));
    return reloj.cancelar;
  }, [intento, pausas, reloj]);

  // El reloj arranca cuando el navegador pinta el verde. Si se salta ese cuadro,
  // queda el momento del cambio y nunca un inicio viejo.
  useLayoutEffect(() => {
    if (fase !== "ya") return;
    cambio.current = performance.now();
    const id = requestAnimationFrame(() => (cambio.current = performance.now()));
    return () => cancelAnimationFrame(id);
  }, [fase]);

  function tocar(e: React.SyntheticEvent) {
    if (fase === "midio" && tiempos.length >= total) return;
    if (fase === "midio" || fase === "pronto") return setIntento(intento + 1);
    const ms = Math.round(e.timeStamp - cambio.current);
    if (fase === "espera" || !cambio.current || ms < LIMITE_HUMANO) {
      reloj.cancelar();
      sonar("mal");
      return setFase("pronto");
    }
    const lista = [...tiempos, Math.min(ms, 3000)];
    sonar("bien", lista.length);
    setTiempos(lista);
    setFase("midio");
    if (lista.length === total) reloj.luego(800, () => terminar(mediana(lista)));
  }

  return (
    <button
      className={`lleno lamina ${fase === "espera" ? "estado-espera" : fase === "ya" ? "estado-ya" : ""}`}
      {...alTocar(tocar)}
    >
      <span style={{ marginTop: 28 }} aria-live="assertive">
        {fase === "espera" && <span className="grande">{t("Espera", "Wait")}</span>}
        {fase === "ya" && <span className="grande">{t("¡Ya!", "Now!")}</span>}
        {fase === "pronto" && <span className="grande">{t("Muy pronto", "Too soon")}</span>}
        {fase === "midio" && <span className="grande">{tiempos.at(-1)} ms</span>}
      </span>
      <span>
        {fase === "espera" && t("Toca cuando se ponga verde.", "Tap when it turns green.")}
        {fase === "pronto" && t("Ese no cuenta. Toca para repetir.", "That one doesn't count. Tap to retry.")}
        {fase === "midio" && tiempos.length < total && t("Toca para el siguiente.", "Tap for the next one.")}
      </span>
    </button>
  );
}
