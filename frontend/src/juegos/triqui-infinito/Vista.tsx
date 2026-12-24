import { useEffect, useRef, useState } from "react";
import { crearAzar } from "@/motor/azar";
import { t } from "@/motor/idioma";
import { useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { Mesa } from "@/juegos/triqui/Mesa";
import { aTablero, FICHAS, jugadaMaquina, libres, lineaDe, mesaVacia, poner } from "./logica";

const MAXIMO_JUGADAS = 60;

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [mesa, setMesa] = useState(mesaVacia);
  const [jugadas, setJugadas] = useState(0);
  const [victorias, setVictorias] = useState(0);
  const [partida, setPartida] = useState(0);
  const [turno, setTurno] = useState<"X" | "O">("X");
  const [aviso, setAviso] = useState("");
  const azar = useRef(crearAzar(semilla));
  const reloj = useReloj();
  const linea = lineaDe(mesa.X) ?? lineaDe(mesa.O);
  const cerrado = !!linea || jugadas >= MAXIMO_JUGADAS;

  useEffect(() => {
    marcar(t(`${victorias} victorias`, `${victorias} wins`));
  }, [victorias, marcar]);

  const cerrar = useUltima(() => {
    if (!lineaDe(mesa.X)) {
      sonar("mal");
      setAviso(linea ? t("Ganó la máquina", "The machine won") : t("Se agotaron las jugadas", "Out of moves"));
      return reloj.luego(1400, () => terminar(victorias));
    }
    sonar("bien", victorias + 2);
    setAviso(t("Ganaste. Ahora es más lista.", "You won. It's smarter now."));
    setVictorias(victorias + 1);
    reloj.luego(1100, () => {
      setMesa(mesaVacia());
      setJugadas(0);
      setAviso("");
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
      setMesa(poner(mesa, "O", jugadaMaquina(mesa, victorias, azar.current)));
      setJugadas((j) => j + 1);
      setTurno("X");
    }, 420);
    return () => clearTimeout(id);
  }, [turno, cerrado, mesa, victorias]);

  function tocar(i: number) {
    if (turno !== "X" || cerrado || !libres(mesa).includes(i)) return;
    sonar("toque", 1);
    setMesa(poner(mesa, "X", i));
    setJugadas(jugadas + 1);
    setTurno("O");
  }

  const vieja = !cerrado && mesa[turno].length === FICHAS ? mesa[turno][0] : undefined;
  return (
    <div className="centro">
      <Mesa tablero={aTablero(mesa)} linea={linea} vieja={vieja} tocar={tocar} />
      <p className="nota" aria-live="polite">
        {aviso || (vieja !== undefined && turno === "X" ? t("La que titila se va cuando juegues", "The fading one goes when you play") : t("Juegas con X", "You play X"))}
      </p>
    </div>
  );
}
