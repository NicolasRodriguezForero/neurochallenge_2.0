import { useEffect, useState } from "react";
import { sinMovimiento } from "@/motor/ajustes";
import { t } from "@/motor/idioma";

const RITMO = 2200;

/** Enseña a jugar Reacción sin jugarla. Tocar un paso detiene la animación. */
export function Demostracion() {
  const [paso, setPaso] = useState(0);
  const [sola, setSola] = useState(() => !sinMovimiento());

  useEffect(() => {
    if (!sola) return;
    const id = setInterval(() => setPaso((p) => (p + 1) % 3), RITMO);
    return () => clearInterval(id);
  }, [sola]);

  const pasos = [
    [t("Espera", "Wait"), t("El círculo está rojo.", "The circle is red.")],
    [t("Toca", "Tap"), t("Cambió a verde.", "It turned green.")],
    [t("Listo", "Done"), t("Ves tu tiempo.", "You see your time.")],
  ];
  return (
    <div className="demo" data-paso={paso}>
      <div className="demo-pantalla" aria-hidden="true">
        <span className="demo-disco">{[t("Espera", "Wait"), t("¡Toca!", "Tap!"), t("Este fue tu tiempo", "This was your time")][paso]}</span>
        <svg className="demo-mano" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 11V4a2 2 0 0 1 4 0v6l6.5 1.3a3 3 0 0 1 2.5 3V17a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7L4 15a1.8 1.8 0 0 1 2.7-2.3z" />
        </svg>
      </div>
      <div className="demo-pasos">
        {pasos.map(([titulo, texto], i) => (
          <button key={i} aria-current={i === paso ? "step" : undefined} onClick={() => { setSola(false); setPaso(i); }}>
            <strong>{titulo}</strong>{texto}
          </button>
        ))}
      </div>
    </div>
  );
}
