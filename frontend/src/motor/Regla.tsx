import { useState } from "react";
import { conPuntos, puntos } from "./puntaje";
import { t } from "./idioma";
import type { Definicion } from "./tipos";

/** Dos intentos más cerca que esto se tocan por turnos. */
const JUNTOS = 2;

/**
 * Tus intentos en una sola escala para todos los juegos: 100 puntos a la
 * izquierda y 0 a la derecha. Tocar una línea muestra su marca.
 */
export function Regla({ juego, valores }: { juego: Definicion; valores: number[] }) {
  const [tocado, setTocado] = useState<number | null>(null);
  const ultimo = valores.length - 1;
  const elegido = tocado !== null && tocado <= ultimo ? tocado : ultimo;
  const lugar = (i: number) => 100 - puntos(juego, valores[i]);

  function tocar(e: React.MouseEvent<HTMLDivElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - caja.left) / caja.width) * 100;
    const lejos = valores.map((_, i) => Math.abs(lugar(i) - x));
    const cerca = Math.min(...lejos);
    const grupo = lejos.flatMap((d, i) => (d - cerca <= JUNTOS ? [i] : []));
    // El más cercano primero; si ya estaba elegido, sigue el de al lado
    setTocado(grupo.includes(elegido) ? grupo[(grupo.indexOf(elegido) + 1) % grupo.length] : lejos.indexOf(cerca));
  }

  function teclear(e: React.KeyboardEvent) {
    const paso = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    setTocado(Math.min(ultimo, Math.max(0, elegido + paso)));
  }

  const detalle = `${t(`Intento ${elegido + 1} de ${valores.length}`, `Try ${elegido + 1} of ${valores.length}`)}: ${conPuntos(juego, valores[elegido])}`;
  return (
    <div>
      <p className="regla-detalle"><strong>{detalle}</strong></p>
      <div
        className="regla"
        role="slider"
        tabIndex={0}
        aria-label={t("Tus intentos, del primero al último", "Your tries, first to last")}
        aria-valuemin={1}
        aria-valuemax={valores.length}
        aria-valuenow={elegido + 1}
        aria-valuetext={detalle}
        onClick={tocar}
        onKeyDown={teclear}
      >
        <div className="eje" />
        {valores.map((_, i) => (
          <b key={i} className={`${i === ultimo ? "ultimo" : ""} ${i === elegido ? "elegido" : ""}`} style={{ left: `${lugar(i)}%` }} />
        ))}
        <span>{t("100 puntos", "100 points")}</span>
        <span>0</span>
      </div>
      <p className="nota">{t("Más a la izquierda, mejor. Toca una línea para ver su resultado.", "Further left is better. Tap a line to see its result.")}</p>
    </div>
  );
}
