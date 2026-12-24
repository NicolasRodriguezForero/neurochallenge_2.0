import { useEffect, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { crearOrden } from "./logica";

export default function Vista({ semilla, velocidad, marcar, terminar }: PropsJuego) {
  const [orden] = useState(() => crearOrden(semilla));
  const [nivel, setNivel] = useState(1);
  const [paso, setPaso] = useState(0);
  const [turno, setTurno] = useState(false);
  const [prendida, setPrendida] = useState<number | null>(null);
  const [mala, setMala] = useState<number | null>(null);
  const reloj = useReloj();

  useEffect(() => {
    marcar(`${turno ? t("Repite", "Repeat") : t("Mira", "Watch")} · ${t("nivel", "level")} ${nivel}`);
  }, [turno, nivel, marcar]);

  useEffect(() => {
    const ritmo = 480 / velocidad;
    orden.slice(0, nivel).forEach((casilla, i) => {
      reloj.luego(650 + i * ritmo, () => {
        setPrendida(casilla);
        sonar("toque", casilla);
      });
      reloj.luego(650 + i * ritmo + ritmo * 0.66, () => setPrendida(null));
    });
    reloj.luego(650 + nivel * ritmo, () => setTurno(true));
    return reloj.cancelar;
  }, [nivel, orden, velocidad, reloj]);

  function tocar(casilla: number) {
    if (!turno) return;
    if (casilla !== orden[paso]) {
      setTurno(false);
      setMala(casilla);
      sonar("mal");
      return reloj.luego(900, () => terminar(nivel - 1));
    }
    sonar("toque", casilla);
    setPrendida(casilla);
    reloj.luego(130, () => setPrendida((p) => (p === casilla ? null : p)));
    if (paso + 1 < nivel) return setPaso(paso + 1);
    setTurno(false);
    setPaso(0);
    if (nivel === orden.length) return terminar(nivel);
    reloj.luego(260, () => setNivel(nivel + 1));
  }

  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": 3 } as React.CSSProperties}>
        {Array.from({ length: 9 }, (_, i) => (
          <button
            key={i}
            className={`casilla ${prendida === i ? "on" : ""} ${mala === i ? "mal" : ""}`}
            aria-label={t(`Casilla ${i + 1}`, `Tile ${i + 1}`)}
            {...alTocar(() => tocar(i))}
          />
        ))}
      </div>
    </div>
  );
}
