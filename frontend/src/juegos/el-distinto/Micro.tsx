import { useState } from "react";
import { alTocar } from "@/motor/entrada";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { tableroDe } from "./logica";

function Vista({ semilla, resolver }: PropsMicro) {
  const [{ lado, distinta, comun, otro }] = useState(() => tableroDe(semilla, 5));
  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": lado } as React.CSSProperties}>
        {Array.from({ length: lado * lado }, (_, i) => (
          <button key={i} className="casilla" aria-label={String(i + 1)} style={{ background: i === distinta ? otro : comun }} {...alTocar(() => resolver(i === distinta))} />
        ))}
      </div>
    </div>
  );
}

export default { orden: { es: "La distinta", en: "The odd one" }, Vista } satisfies Micro;
