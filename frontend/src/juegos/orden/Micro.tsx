import { useState } from "react";
import { barajar, crearAzar } from "@/motor/azar";
import { alTocar } from "@/motor/entrada";
import { sonar } from "@/motor/sonido";
import type { Micro, PropsMicro } from "@/motor/tipos";

const CUANTOS = 3;

function Vista({ semilla, resolver }: PropsMicro) {
  const [numeros] = useState(() => barajar(crearAzar(semilla), [1, 2, 3, 4, 5, 6, 7, 8, 9]));
  const [sigue, setSigue] = useState(1);
  function tocar(n: number) {
    if (n !== sigue) return resolver(false);
    sonar("toque", n);
    setSigue(n + 1);
    if (n === CUANTOS) resolver(true);
  }
  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": 3 } as React.CSSProperties}>
        {numeros.map((n) =>
          n > CUANTOS || n < sigue ? (
            <span key={n} className="casilla oculta" />
          ) : (
            <button key={n} className={`casilla ${sigue > 1 ? "on" : ""}`} {...alTocar(() => tocar(n))}>
              {sigue > 1 ? "" : n}
            </button>
          )
        )}
      </div>
    </div>
  );
}

export default { orden: { es: "Uno, dos, tres", en: "One, two, three" }, Vista } satisfies Micro;
