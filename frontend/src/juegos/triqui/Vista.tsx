import { useEffect, useRef, useState } from "react";
import { crearAzar } from "@/motor/azar";
import { t } from "@/motor/idioma";
import { useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { jugadaMaquina, libres, lineaGanadora, vacio } from "./logica";
import { Mesa } from "./Mesa";

/** Tres empates seguidos: la máquina ya no va a fallar. */
const MAXIMO_EMPATES = 3;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [tablero, setTablero] = useState(vacio);
  const [victorias, setVictorias] = useState(0);
  const [empates, setEmpates] = useState(0);
  const [partida, setPartida] = useState(0);
  const [turno, setTurno] = useState<"X" | "O">("X");
  const [aviso, setAviso] = useState("");
  const azar = useRef(crearAzar(semilla));
  const reloj = useReloj();
  const linea = lineaGanadora(tablero);
  const cerrado = !!linea || !libres(tablero).length;

  useEffect(() => {
    marcar(t(`${victorias} victorias`, `${victorias} wins`));
  }, [victorias, marcar]);

  const cerrar = useUltima(() => {
    const gana = linea && tablero[linea[0]];
    if (gana === "O") {
      sonar("mal");
      setAviso(t("Ganó la máquina", "The machine won"));
      return reloj.luego(1400, () => terminar(victorias));
    }
    const seguidos = gana ? 0 : empates + 1;
    sonar(gana ? "bien" : "toque", victorias + 2);
    setAviso(gana ? t("Ganaste. Ahora es más lista.", "You won. It's smarter now.") : t("Empate", "Draw"));
    if (gana) setVictorias(victorias + 1);
    setEmpates(seguidos);
    reloj.luego(1100, () => {
      if (seguidos === MAXIMO_EMPATES) return terminar(victorias);
      setTablero(vacio());
      setAviso("");
      // Empieza una vez cada uno
      setTurno(partida % 2 ? "X" : "O");
      setPartida(partida + 1);
    });
  });
  useEffect(() => {
    if (cerrado) cerrar();
  }, [cerrado, cerrar]);

  useEffect(() => {
    if (turno !== "O" || cerrado) return;
    const id = window.setTimeout(() => {
      const i = jugadaMaquina(tablero, victorias, azar.current);
      setTablero(tablero.map((c, j) => (j === i ? "O" : c)));
      setTurno("X");
    }, 420);
    return () => clearTimeout(id);
  }, [turno, cerrado, tablero, victorias]);

  function tocar(i: number) {
    if (turno !== "X" || cerrado || tablero[i]) return;
    sonar("toque", 1);
    setTablero(tablero.map((c, j) => (j === i ? "X" : c)));
    setTurno("O");
  }

  return (
    <div className="centro">
      <Mesa tablero={tablero} linea={linea} tocar={tocar} />
      <p className="nota" aria-live="polite">
        {aviso || (turno === "X" ? t("Juegas con X", "You play X") : t("Piensa la máquina", "The machine is thinking"))}
      </p>
    </div>
  );
}
