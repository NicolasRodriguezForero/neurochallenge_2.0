import { cifra, marca } from "./puntaje";
import { t } from "./idioma";
import type { Definicion } from "./tipos";

/** Tus intentos sobre una regla. La derecha siempre es mejor. */
export function Regla({ juego, valores }: { juego: Definicion; valores: number[] }) {
  const [peor, mejor] = juego.escala;
  const lugar = (v: number) => Math.min(100, Math.max(0, ((v - peor) / (mejor - peor)) * 100));
  return (
    <div
      className="regla"
      role="img"
      aria-label={t(
        `Tus últimos ${valores.length} resultados. El más reciente: ${marca(juego, valores.at(-1)!)}`,
        `Your last ${valores.length} results. The latest: ${marca(juego, valores.at(-1)!)}`
      )}
    >
      <div className="eje" />
      {valores.map((v, i) => (
        <b key={i} className={i === valores.length - 1 ? "ultimo" : ""} style={{ left: `${lugar(v)}%` }} />
      ))}
      <span>{cifra(juego, peor)}</span>
      <span>{marca(juego, mejor)}</span>
    </div>
  );
}
