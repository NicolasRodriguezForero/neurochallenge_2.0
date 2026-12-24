import { useEffect, useMemo, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useCuadros, useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { avanzar, OBJETIVOS, rondaDe, RONDAS } from "./logica";

const MUEVE = 5000;

export default function Vista({ semilla, velocidad, marcar, terminar }: PropsJuego) {
  const [ronda, setRonda] = useState(0);
  const [fase, setFase] = useState<"mira" | "mueve" | "elige" | "revela">("mira");
  const [elegidas, setElegidas] = useState<number[]>([]);
  const [total, setTotal] = useState(0);
  const { bolas, objetivos } = useMemo(() => rondaDe(semilla, ronda, velocidad), [semilla, ronda, velocidad]);
  const nodos = useRef<(HTMLButtonElement | null)[]>([]);
  const reloj = useReloj();
  const fin = useUltima(terminar);

  const pintar = useUltima(() =>
    bolas.forEach((b, i) => {
      const nodo = nodos.current[i];
      if (nodo) Object.assign(nodo.style, { left: `${b.x}%`, top: `${b.y}%` });
    })
  );
  useEffect(() => pintar(), [bolas, pintar]);

  useEffect(() => {
    marcar(
      fase === "mira" ? t("Recuerda estas tres", "Remember these three")
        : fase === "mueve" ? t("Síguelas", "Follow them")
          : fase === "elige" ? t("¿Cuáles eran?", "Which ones?")
            : `${total} / ${OBJETIVOS * (ronda + 1)}`
    );
    if (fase === "mira") reloj.luego(1700, () => setFase("mueve"));
    if (fase === "mueve") reloj.luego(MUEVE, () => setFase("elige"));
    if (fase === "revela")
      reloj.luego(1300, () => {
        if (ronda + 1 === RONDAS) return fin(total);
        setElegidas([]);
        setRonda(ronda + 1);
        setFase("mira");
      });
    return reloj.cancelar;
  }, [fase, ronda, total, marcar, reloj, fin]);

  useCuadros(fase === "mueve", (_, paso) => {
    avanzar(bolas, paso);
    pintar();
  });

  function elegir(i: number) {
    if (fase !== "elige") return;
    if (elegidas.includes(i)) return setElegidas(elegidas.filter((e) => e !== i));
    const lista = [...elegidas, i];
    setElegidas(lista);
    sonar("toque", lista.length);
    if (lista.length < OBJETIVOS) return;
    const bien = lista.filter((e) => objetivos.includes(e)).length;
    sonar(bien === OBJETIVOS ? "bien" : "mal", 4);
    setTotal(total + bien);
    setFase("revela");
  }

  return (
    <div className="campo-cuadrado">
      {bolas.map((_, i) => {
        const meta = objetivos.includes(i) && (fase === "mira" || fase === "revela");
        const elegida = elegidas.includes(i);
        return (
          <button
            key={i}
            ref={(nodo) => {
              nodos.current[i] = nodo;
            }}
            className={`bola ${meta ? "meta" : ""} ${elegida ? (fase === "revela" && !meta ? "fallo" : "elegida") : ""}`}
            aria-label={t(`Bola ${i + 1}`, `Ball ${i + 1}`)}
            {...alTocar(() => elegir(i))}
          />
        );
      })}
    </div>
  );
}
