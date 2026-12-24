import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useCuadros, useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { blancos, TOTAL } from "./logica";

export default function Vista({ semilla, fantasma, marcar, registrar, terminar }: PropsJuego) {
  const [lista] = useState(() => blancos(semilla));
  const [n, setN] = useState(0);
  const [rival, setRival] = useState(0);
  const inicio = useRef(0);
  const reloj = useReloj();

  useEffect(() => {
    marcar(n ? t(`Quedan ${Math.max(0, TOTAL + 1 - n)}`, `${Math.max(0, TOTAL + 1 - n)} left`) : t("El primero arranca el reloj", "The first one starts the clock"));
  }, [n, marcar]);

  useCuadros(!!fantasma && n > 0 && n <= TOTAL, () => {
    const ms = performance.now() - inicio.current;
    setRival(fantasma!.filter(([cuando]) => cuando <= ms).length);
  });

  function dar() {
    const { x, y } = lista[n];
    registrar(x, y);
    if (n === 0) inicio.current = performance.now();
    sonar("bien", n % 9);
    setN(n + 1);
    if (n === TOTAL) {
      const media = (performance.now() - inicio.current) / TOTAL;
      reloj.luego(350, () => terminar(media));
    }
  }

  const blanco = lista[n];
  const otro = fantasma && n > 0 ? lista[Math.min(rival, TOTAL)] : undefined;
  return (
    <div className="lleno">
      {otro && <i className="fantasma" style={{ left: `${otro.x * 100}%`, top: `${otro.y * 100}%` }} />}
      {blanco && (
        <button
          key={n}
          className="blanco entra"
          aria-label={t("Blanco", "Target")}
          // Con teclado se sigue sin tener que buscar el siguiente blanco
          ref={(nodo) => nodo?.focus({ preventScroll: true })}
          style={{ left: `${blanco.x * 100}%`, top: `${blanco.y * 100}%` }}
          {...alTocar(dar)}
        />
      )}
    </div>
  );
}
