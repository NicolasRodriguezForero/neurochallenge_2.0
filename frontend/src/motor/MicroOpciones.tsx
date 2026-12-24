import { useState } from "react";
import { alTocar } from "./entrada";
import type { PropsMicro } from "./tipos";

interface Props {
  children: React.ReactNode;
  opciones: { contenido: React.ReactNode; bien: boolean; etiqueta?: string }[];
  resolver: PropsMicro["resolver"];
}

/** Pregunta con una sola respuesta para Ráfaga. */
export function MicroOpciones({ children, opciones, resolver }: Props) {
  const [elegida, setElegida] = useState<number | null>(null);
  return (
    <div className="columna">
      {children}
      <div className="opciones">
        {opciones.map((o, i) => (
          <button
            key={i}
            aria-label={o.etiqueta}
            className={`opcion ${elegida === i ? (o.bien ? "bien" : "mal") : ""}`}
            {...alTocar(() => {
              if (elegida !== null) return;
              setElegida(i);
              resolver(o.bien);
            })}
          >
            {o.contenido}
          </button>
        ))}
      </div>
    </div>
  );
}
