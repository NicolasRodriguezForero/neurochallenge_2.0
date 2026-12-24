import { useEffect, useMemo, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { Figura } from "./Figura";
import { preguntaDe } from "./logica";

const VIDAS = 2;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [nivel, setNivel] = useState(1);
  const [aciertos, setAciertos] = useState(0);
  const [vidas, setVidas] = useState(VIDAS);
  const [elegida, setElegida] = useState<number | null>(null);
  const pregunta = useMemo(() => preguntaDe(semilla, nivel), [semilla, nivel]);
  const reloj = useReloj();

  useEffect(() => {
    marcar(`${t("Nivel", "Level")} ${nivel}`);
  }, [nivel, marcar]);

  function elegir(i: number) {
    if (elegida !== null) return;
    const bien = i === pregunta.correcta;
    sonar(bien ? "bien" : "mal", aciertos);
    setElegida(i);
    if (bien) setAciertos(aciertos + 1);
    else setVidas(vidas - 1);
    reloj.luego(bien ? 450 : 1500, () => {
      if (!bien && vidas === 1) return terminar(aciertos);
      setElegida(null);
      setNivel(nivel + 1);
    });
  }

  return (
    <>
      <Vidas quedan={vidas} total={VIDAS} />
      <div className="columna">
        <div key={nivel} className="serie entra">
          {pregunta.serie.map((f, i) => <div key={i}><Figura {...f} /></div>)}
          <div className="falta">?</div>
        </div>
        <div className="opciones" style={{ maxWidth: 420 }}>
          {pregunta.opciones.map((f, i) => (
            <button
              key={i}
              className="opcion"
              style={{ boxShadow: elegida === null ? undefined : i === pregunta.correcta ? "inset 0 0 0 5px var(--color)" : i === elegida ? "inset 0 0 0 5px var(--espera)" : undefined }}
              aria-label={`${t("Opción", "Option")} ${i + 1}`}
              {...alTocar(() => elegir(i))}
            >
              <span style={{ width: 110, display: "block" }}><Figura {...f} /></span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
