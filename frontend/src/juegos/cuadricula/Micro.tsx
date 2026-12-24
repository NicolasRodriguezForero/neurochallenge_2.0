import { useEffect, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { sonar } from "@/motor/sonido";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { tableroDe } from "./logica";

function Vista({ semilla, tiempo, resolver }: PropsMicro) {
  const [{ lado, marcadas }] = useState(() => tableroDe(semilla, 1));
  const [mira, setMira] = useState(true);
  const [tocadas, setTocadas] = useState<number[]>([]);
  useEffect(() => {
    const id = setTimeout(() => setMira(false), tiempo * 0.28);
    return () => clearTimeout(id);
  }, [tiempo]);
  function tocar(i: number) {
    if (mira || tocadas.includes(i)) return;
    if (!marcadas.includes(i)) return resolver(false);
    sonar("toque", tocadas.length);
    setTocadas([...tocadas, i]);
    if (tocadas.length + 1 === marcadas.length) resolver(true);
  }
  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": lado } as React.CSSProperties}>
        {Array.from({ length: lado * lado }, (_, i) => (
          <button key={i} className={`casilla ${(mira && marcadas.includes(i)) || tocadas.includes(i) ? "on" : ""}`} aria-label={String(i + 1)} {...alTocar(() => tocar(i))} />
        ))}
      </div>
    </div>
  );
}

export default { orden: { es: "Marca las que viste", en: "Mark what you saw" }, Vista } satisfies Micro;
