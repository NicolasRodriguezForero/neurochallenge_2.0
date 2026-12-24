import { useEffect, useMemo, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { tableroDe } from "./logica";

const VIDAS = 3;
const VISIBLE = 1100;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [nivel, setNivel] = useState(1);
  const [vidas, setVidas] = useState(VIDAS);
  const [fase, setFase] = useState<"mira" | "marca" | "revela">("mira");
  const [tocadas, setTocadas] = useState<number[]>([]);
  const tablero = useMemo(() => tableroDe(semilla, nivel), [semilla, nivel]);
  const reloj = useReloj();

  useEffect(() => {
    const verbo = fase === "mira" ? t("Mira", "Look") : t("Marca", "Mark");
    marcar(`${verbo} · ${t("nivel", "level")} ${nivel}`);
  }, [fase, nivel, marcar]);

  useEffect(() => {
    reloj.luego(VISIBLE, () => setFase("marca"));
    return reloj.cancelar;
  }, [nivel, reloj]);

  function tocar(i: number) {
    if (fase !== "marca" || tocadas.includes(i)) return;
    const lista = [...tocadas, i];
    setTocadas(lista);
    if (!tablero.marcadas.includes(i)) {
      sonar("mal");
      setVidas(vidas - 1);
      if (vidas > 1) return;
      setFase("revela");
      return reloj.luego(1200, () => terminar(nivel - 1));
    }
    const buenas = lista.filter((c) => tablero.marcadas.includes(c)).length;
    sonar("bien", buenas - 1);
    if (buenas < tablero.marcadas.length) return;
    setFase("revela");
    reloj.luego(450, () => {
      setTocadas([]);
      setFase("mira");
      setNivel(nivel + 1);
    });
  }

  return (
    <>
      <Vidas quedan={vidas} total={VIDAS} />
      <div className="centro">
        <div key={nivel} className="rejilla" style={{ "--lado": tablero.lado } as React.CSSProperties}>
          {Array.from({ length: tablero.lado ** 2 }, (_, i) => {
            const marcada = tablero.marcadas.includes(i);
            const on = marcada && (fase !== "marca" || tocadas.includes(i));
            const mal = !marcada && tocadas.includes(i);
            return (
              <button
                key={i}
                className={`casilla ${on ? "on" : ""} ${mal ? "mal" : ""}`}
                aria-label={t(`Casilla ${i + 1}`, `Tile ${i + 1}`) + (on ? t(", encendida", ", lit") : "")}
                {...alTocar(() => tocar(i))}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
