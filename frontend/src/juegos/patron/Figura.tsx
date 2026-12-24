import type { Figura as Datos } from "./logica";

/* Las tres formas se ven distintas en cada giro. */
const FORMAS = [
  <path key="0" d="M50 12l36 72H14z" />,
  <path key="1" d="M14 62a36 36 0 0 1 72 0z" />,
  <path key="2" d="M22 14h24v46h34v24H22z" />,
];

export const Figura = ({ forma, giro, cantidad, llena }: Datos) => (
  <span style={{ display: "flex", justifyContent: "center", gap: "4%", width: "100%" }}>
    {Array.from({ length: cantidad + 1 }, (_, i) => (
      <svg
        key={i}
        viewBox="0 0 100 100"
        style={{ width: `${[66, 45, 31][cantidad]}%`, transform: `rotate(${giro * 90}deg)` }}
        fill={llena ? "var(--color)" : "none"}
        stroke="var(--color)"
        strokeWidth="9"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {FORMAS[forma]}
      </svg>
    ))}
  </span>
);
