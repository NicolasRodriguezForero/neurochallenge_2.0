import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { LADO, tabla, TOTAL } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [numeros] = useState(() => tabla(semilla));
  const [sigue, setSigue] = useState(1);
  const [mala, setMala] = useState<number | null>(null);
  const inicio = useRef(0);
  const reloj = useReloj();

  useEffect(() => {
    inicio.current = performance.now();
  }, []);
  useEffect(() => {
    marcar(sigue > TOTAL ? "" : t(`Busca el ${sigue}`, `Find ${sigue}`));
  }, [sigue, marcar]);

  function tocar(n: number) {
    if (n !== sigue) {
      if (n > sigue) {
        sonar("mal");
        setMala(n);
        reloj.luego(300, () => setMala(null));
      }
      return;
    }
    sonar("bien", (n - 1) % 8);
    setSigue(n + 1);
    if (n === TOTAL) {
      const ms = performance.now() - inicio.current;
      reloj.luego(300, () => terminar(ms));
    }
  }

  return (
    <div className="centro">
      <div className="rejilla" style={{ "--lado": LADO } as React.CSSProperties}>
        {numeros.map((n) => (
          <button key={n} className={`casilla ${n < sigue ? "hecha" : ""}`} style={mala === n ? { animation: "sacudir .28s", background: "var(--espera)", color: "var(--oscuro)" } : undefined} {...alTocar(() => tocar(n))}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
