import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { estimulos, MOSTRAR, puntuar } from "./logica";

export default function Vista({ semilla, corta, velocidad, marcar, terminar }: PropsJuego) {
  const [lista] = useState(() => estimulos(semilla, corta ? 12 : 20));
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState<"pausa" | "muestra" | "bien" | "mal">("pausa");
  const inicio = useRef(0);
  const tiempos = useRef<number[]>([]);
  const errores = useRef(0);
  const reloj = useReloj();
  const actual = lista[indice];

  useEffect(() => {
    marcar(t(`${indice + 1} de ${lista.length}`, `${indice + 1} of ${lista.length}`));
  }, [indice, lista.length, marcar]);

  useEffect(() => {
    if (fase !== "pausa") return;
    reloj.luego(actual.pausa / velocidad, () => setFase("muestra"));
    return reloj.cancelar;
  }, [fase, actual, velocidad, reloj]);

  useEffect(() => {
    if (fase !== "muestra") return;
    // El cuadro lo afina; si el navegador se lo salta, no queda un inicio viejo
    inicio.current = performance.now();
    const id = requestAnimationFrame(() => (inicio.current = performance.now()));
    reloj.luego(MOSTRAR / velocidad, () => cerrar(!actual.circulo));
    return () => cancelAnimationFrame(id);
    // Solo al empezar a mostrar: cerrar() usa el estímulo de este mismo paso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase]);

  function cerrar(acierto: boolean) {
    reloj.cancelar();
    if (acierto) sonar("bien", tiempos.current.length % 8);
    else {
      errores.current++;
      sonar("mal");
    }
    setFase(acierto ? "bien" : "mal");
    reloj.luego(acierto ? 160 : 420, () => {
      if (indice + 1 === lista.length)
        return terminar(puntuar(tiempos.current, errores.current));
      setIndice(indice + 1);
      setFase("pausa");
    });
  }

  function tocar(e: React.SyntheticEvent) {
    if (fase !== "muestra") return;
    if (actual.circulo) tiempos.current.push(Math.max(120, e.timeStamp - inicio.current));
    cerrar(actual.circulo);
  }

  return (
    <button className="lleno centro" aria-label={t("Tocar", "Tap")} {...alTocar(tocar)}>
      <span style={{ height: "34vmin", maxHeight: 220, minHeight: 120, display: "grid", placeItems: "center" }}>
        {fase === "muestra" && <span className={`figura entra ${actual.circulo ? "circulo" : "cuadrado"}`} />}
        {fase === "mal" && <span className="grande">×</span>}
        {fase === "pausa" && <span className="nota">+</span>}
      </span>
      <span className="nota">{t("Círculo: toca. Cuadrado: quieto.", "Circle: tap. Square: hold still.")}</span>
    </button>
  );
}
