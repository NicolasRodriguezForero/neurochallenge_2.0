import { useState } from "react";
import { alTocar } from "@/motor/entrada";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { LADO, solucion, tocar } from "./logica";

function Vista({ semilla, resolver }: PropsMicro) {
  const [clave] = useState(() => solucion(semilla, 0)[0]);
  const [tablero, setTablero] = useState(() => tocar(Array<boolean>(LADO * LADO).fill(false), clave));
  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": LADO } as React.CSSProperties}>
        {tablero.map((luz, i) => (
          <button
            key={i}
            className={`casilla ${luz ? "on" : ""}`}
            aria-label={String(i + 1)}
            {...alTocar(() => {
              setTablero(tocar(tablero, i));
              resolver(i === clave);
            })}
          />
        ))}
      </div>
    </div>
  );
}

export default { orden: { es: "Apágalas de un toque", en: "One tap, all off" }, Vista } satisfies Micro;
