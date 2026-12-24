import { useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { sonar } from "@/motor/sonido";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { blancos } from "./logica";

const CUANTOS = 4;

function Vista({ semilla, resolver }: PropsMicro) {
  const [lista] = useState(() => blancos(semilla).slice(1, CUANTOS + 1));
  const [n, setN] = useState(0);
  const blanco = lista[n];
  return (
    <div className="lleno">
      {blanco && (
        <button
          key={n}
          className="blanco entra"
          aria-label={t("Blanco", "Target")}
          style={{ left: `${blanco.x * 100}%`, top: `${blanco.y * 100}%` }}
          {...alTocar(() => {
            sonar("toque", n);
            setN(n + 1);
            if (n + 1 === CUANTOS) resolver(true);
          })}
        />
      )}
    </div>
  );
}

export default { orden: { es: "Dale a los cuatro", en: "Hit all four" }, Vista } satisfies Micro;
