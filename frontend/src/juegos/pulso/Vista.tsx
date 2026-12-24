import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { GUIA, intervaloDe, puntuar } from "./logica";

export default function Vista({ semilla, corta, marcar, terminar }: PropsJuego) {
  const meta = corta ? 10 : 16;
  const [intervalo] = useState(() => intervaloDe(semilla));
  const [golpe, setGolpe] = useState(0);
  const [solo, setSolo] = useState(false);
  const [cuenta, setCuenta] = useState(0);
  const toques = useRef<number[]>([]);
  const reloj = useReloj();
  const espera = useRef(0);

  useEffect(() => {
    marcar(solo ? `${cuenta} / ${meta}` : t("Escucha y sigue", "Listen and follow"));
  }, [solo, cuenta, meta, marcar]);

  useEffect(() => {
    for (let i = 0; i < GUIA; i++)
      reloj.luego(500 + i * intervalo, () => {
        setGolpe(i + 1);
        sonar("tic");
      });
    // El silencio empieza medio pulso después del último golpe
    reloj.luego(500 + (GUIA - 0.5) * intervalo, () => setSolo(true));
    return reloj.cancelar;
  }, [intervalo, reloj]);

  // Si deja de tocar, termina con el desvío máximo en vez de quedarse esperando
  useEffect(() => {
    if (!solo) return;
    espera.current = window.setTimeout(() => terminar(1000), 5000);
    return () => clearTimeout(espera.current);
  }, [solo, cuenta, terminar]);

  function tocar(e: React.SyntheticEvent) {
    if (!solo) return setGolpe((g) => g);
    if (toques.current.length >= meta) return;
    toques.current.push(e.timeStamp);
    setCuenta(toques.current.length);
    sonar("toque", 1);
    if (toques.current.length === meta) {
      clearTimeout(espera.current);
      reloj.luego(300, () => terminar(puntuar(toques.current, intervalo)));
    }
  }

  return (
    <button className="lleno centro" {...alTocar(tocar)}>
      <span key={solo ? `s${cuenta}` : `g${golpe}`} className={`latido ${golpe ? "golpe" : ""}`}>
        <span className="grande">{solo ? cuenta || "" : golpe || ""}</span>
      </span>
      <span className="nota">
        {solo ? t("Ahora sin ayuda. No pares.", "Now on your own. Don't stop.") : t("Toca al mismo ritmo.", "Tap along with the beat.")}
      </span>
    </button>
  );
}
