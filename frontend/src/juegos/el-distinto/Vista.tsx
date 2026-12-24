import { useEffect, useMemo, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { tableroDe } from "./logica";

const VIDAS = 3;
const POR_NIVEL = 12_000;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [nivel, setNivel] = useState(1);
  const [vidas, setVidas] = useState(VIDAS);
  const [mala, setMala] = useState<number | null>(null);
  const [muestra, setMuestra] = useState(false);
  const tablero = useMemo(() => tableroDe(semilla, nivel), [semilla, nivel]);
  const reloj = useReloj();

  useEffect(() => {
    marcar(`${t("Nivel", "Level")} ${nivel}`);
  }, [nivel, marcar]);

  useEffect(() => {
    if (muestra) return;
    reloj.luego(POR_NIVEL, () => fallar(null));
    return reloj.cancelar;
    // El plazo se reinicia por nivel o por vida perdida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivel, vidas]);

  function fallar(casilla: number | null) {
    sonar("mal");
    setMala(casilla);
    setVidas(vidas - 1);
    if (vidas > 1) return;
    setMuestra(true);
    reloj.cancelar();
    // Tras el efecto que limpia los relojes de la vida perdida
    window.setTimeout(() => terminar(nivel - 1), 1200);
  }

  function tocar(i: number) {
    if (muestra) return;
    if (i !== tablero.distinta) return fallar(i);
    sonar("bien", nivel - 1);
    setMala(null);
    setNivel(nivel + 1);
  }

  return (
    <>
      <Vidas quedan={vidas} total={VIDAS} />
      <div className="centro">
        <div key={nivel} className="rejilla" style={{ "--lado": tablero.lado } as React.CSSProperties}>
          {Array.from({ length: tablero.lado ** 2 }, (_, i) => (
            <button
              key={i}
              className="casilla"
              aria-label={t(`Casilla ${i + 1}`, `Tile ${i + 1}`)}
              style={{
                background: i === tablero.distinta ? tablero.otro : tablero.comun,
                opacity: mala === i ? 0.35 : 1,
                boxShadow: muestra && i === tablero.distinta ? "0 0 0 4px var(--texto)" : undefined,
              }}
              {...alTocar(() => tocar(i))}
            />
          ))}
        </div>
      </div>
    </>
  );
}
