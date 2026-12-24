import type { Figura as Forma } from "./logica";

export const Figura = ({ forma }: { forma: Forma }) => (
  <svg viewBox="0 0 40 40" width="28" fill="var(--color)" role="img" aria-label={forma}>
    {forma === "circulo" && <circle cx="20" cy="20" r="17" />}
    {forma === "triangulo" && <path d="M20 3l18 33H2z" />}
    {forma === "cuadrado" && <rect x="4" y="4" width="32" height="32" rx="5" />}
  </svg>
);
