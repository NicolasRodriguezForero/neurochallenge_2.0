import { useEffect, useState } from "react";
import { alTocar } from "./entrada";
import { useContrarreloj, useReloj, useUltima } from "./reloj";
import { sonar } from "./sonido";
import type { PropsJuego } from "./tipos";

interface Opcion {
  clave: string;
  contenido: React.ReactNode;
  /** Tecla que la elige. */
  tecla: string;
  clase?: string;
  etiqueta?: string;
}

interface Props<P> extends Pick<PropsJuego, "marcar" | "terminar"> {
  preguntas: P[];
  opciones: (p: P) => Opcion[];
  correcta: (p: P) => string;
  pintar: (p: P) => React.ReactNode;
  envoltura?: string;
}

const SEGUNDOS = 30;
/** Un error cuesta un segundo: responder al azar no conviene. */
const CASTIGO = 1000;

/** Preguntas seguidas durante 30 segundos. El resultado son los aciertos. */
export function Contrarreloj<P>({ preguntas, opciones, correcta, pintar, marcar, terminar, envoltura = "opciones" }: Props<P>) {
  const [indice, setIndice] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [racha, setRacha] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const reloj = useReloj();
  useContrarreloj(SEGUNDOS, marcar, () => terminar(aciertos));

  const pregunta = preguntas[indice % preguntas.length];
  const lista = opciones(pregunta);

  function responder(clave: string) {
    if (error) return;
    if (clave === correcta(pregunta)) {
      sonar("bien", racha);
      setAciertos(aciertos + 1);
      setRacha(racha + 1);
      setIndice(indice + 1);
    } else {
      sonar("mal");
      setRacha(0);
      setError(clave);
      reloj.luego(CASTIGO, () => {
        setError(null);
        setIndice(indice + 1);
      });
    }
  }

  const alPulsar = useUltima((e: KeyboardEvent) => {
    const opcion = !e.repeat && lista.find((o) => o.tecla === e.key);
    if (!opcion) return;
    e.preventDefault();
    responder(opcion.clave);
  });
  useEffect(() => {
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [alPulsar]);

  return (
    <div className="columna">
      <div key={indice} className="entra">{pintar(pregunta)}</div>
      <div className={envoltura}>
        {lista.map((o) => (
          <button
            key={o.clave}
            className={`${o.clase ?? "opcion"} ${error === o.clave ? "mal" : error && o.clave === correcta(pregunta) ? "bien" : ""}`}
            aria-label={o.etiqueta}
            {...alTocar(() => responder(o.clave))}
          >
            {o.contenido}
          </button>
        ))}
      </div>
      <p className="nota" aria-live="polite">{aciertos}</p>
    </div>
  );
}
