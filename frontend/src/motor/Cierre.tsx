import { useEffect, useMemo, useState } from "react";
import { sinMovimiento } from "./ajustes";
import { cifra } from "./puntaje";
import { t, type Texto } from "./idioma";
import { sonar } from "./sonido";

interface Props {
  juego: { unidad: Texto };
  valor: number;
  record: boolean;
  color: string;
  detalle?: React.ReactNode;
  children?: React.ReactNode;
}

const DURACION = 550;

/** El número cuenta hasta el resultado. Partículas solo en récords. */
export function Cierre({ juego, valor, record, color, detalle, children }: Props) {
  const [visto, setVisto] = useState(() => (sinMovimiento() ? valor : 0));

  useEffect(() => {
    sonar(record ? "record" : "fin");
  }, [record]);

  useEffect(() => {
    if (sinMovimiento()) return;
    let id = 0;
    const inicio = performance.now();
    const cuadro = (ahora: number) => {
      const p = Math.min(1, (ahora - inicio) / DURACION);
      setVisto(valor * (1 - (1 - p) ** 3));
      if (p < 1) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    // Con la pestaña oculta no hay cuadros: el número final queda igual
    const seguro = setTimeout(() => setVisto(valor), DURACION + 100);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(seguro);
    };
  }, [valor]);

  const chispas = useMemo(
    () =>
      record
        ? Array.from({ length: 22 }, (_, i) => {
            const angulo = (i / 22) * Math.PI * 2;
            const lejos = 130 + (i % 4) * 55;
            return { "--dx": `${Math.cos(angulo) * lejos}px`, "--dy": `${Math.sin(angulo) * lejos}px` } as React.CSSProperties;
          })
        : [],
    [record]
  );

  return (
    <div className="cierre" style={{ "--color": color } as React.CSSProperties}>
      {chispas.map((estilo, i) => <i key={i} className="chispa" style={estilo} />)}
      <div>
        {record && <span className="record">{t("Récord", "New best")}</span>}
        <div className="cifra" aria-hidden="true">
          {cifra(juego, visto)}
          <small>{t(juego.unidad)}</small>
        </div>
        <p className="solo-lectores" role="status">
          {t("Resultado", "Result")}: {cifra(juego, valor)} {t(juego.unidad)}
        </p>
        {detalle}
      </div>
      {children}
    </div>
  );
}
