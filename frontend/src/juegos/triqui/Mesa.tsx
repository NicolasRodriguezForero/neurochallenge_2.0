import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import type { Tablero } from "./logica";

interface Props {
  tablero: Tablero;
  linea?: number[];
  /** Ficha que está por desaparecer. */
  vieja?: number;
  tocar: (casilla: number) => void;
}

export const Mesa = ({ tablero, linea, vieja, tocar }: Props) => (
  <div className="rejilla" style={{ "--lado": 3 } as React.CSSProperties}>
    {tablero.map((ficha, i) => (
      <button
        key={i}
        className={`casilla ${linea?.includes(i) ? "linea" : ""}`}
        aria-label={`${t("Casilla", "Tile")} ${i + 1}: ${ficha ?? t("vacía", "empty")}`}
        {...alTocar(() => tocar(i))}
      >
        {ficha && (
          <svg viewBox="0 0 100 100" className={`ficha ${vieja === i ? "vieja" : ""}`} stroke={ficha === "X" ? "var(--texto)" : "var(--memoria)"} style={{ width: "min(15vw, 84px)", height: "auto" }}>
            {ficha === "X" ? <path d="M16 16l68 68M84 16L16 84" /> : <circle cx="50" cy="50" r="36" />}
          </svg>
        )}
      </button>
    ))}
  </div>
);
