import type { Senal } from "./logica";

export const Flecha = ({ apunta, hueca }: Senal) => (
  <svg
    viewBox="0 0 120 80"
    role="img"
    aria-label={`${apunta}${hueca ? ", hueca" : ""}`}
    style={{ width: "clamp(180px, 46vmin, 280px)", transform: apunta === "izquierda" ? "scaleX(-1)" : undefined }}
  >
    <path
      d="M8 28h56V8l48 32-48 32V52H8z"
      fill={hueca ? "none" : "var(--color)"}
      stroke="var(--color)"
      strokeWidth="6"
      strokeLinejoin="round"
    />
  </svg>
);
