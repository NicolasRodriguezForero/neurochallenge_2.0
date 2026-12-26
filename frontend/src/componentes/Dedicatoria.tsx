import { useEffect, useRef, useState } from "react";
import { t } from "@/motor/idioma";
import { Logo } from "./Logo";

const TOQUES = 5;
/** Más de esto entre dos toques y la cuenta vuelve a empezar. */
const PAUSA = 1500;

/** El logo del pie esconde una dedicatoria: aparece con cinco toques seguidos. */
export function Dedicatoria() {
  const [toques, setToques] = useState(0);
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!toques) return;
    const id = setTimeout(() => setToques(0), PAUSA);
    return () => clearTimeout(id);
  }, [toques]);

  function tocar() {
    if (toques + 1 < TOQUES) return setToques(toques + 1);
    setToques(0);
    ventana.current?.showModal();
  }

  return (
    <>
      <button className="logo-pie" onClick={tocar} aria-label={t("Logo de NeuroChallenge", "NeuroChallenge logo")}>
        {/* La clave repite el recorrido del impulso en cada toque */}
        <span key={toques} className={toques ? "late" : ""}><Logo /></span>
      </button>
      <dialog
        ref={ventana}
        className="dedicatoria"
        aria-labelledby="dedicatoria"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div>
          <svg viewBox="0 0 120 108" aria-hidden="true">
            <path className="impulso" pathLength={100} d="M60 98C22 70 10 52 10 34a24 24 0 0 1 50-9 24 24 0 0 1 50 9c0 18-12 36-50 64" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="60" cy="98" r="8" fill="var(--espera)" />
          </svg>
          <h2 id="dedicatoria">{t("Para mis papás", "For my parents")}</h2>
          <p>{t("Hecho con amor. Detrás de cada desafío hay algo que ustedes me enseñaron.", "Made with love. Behind every challenge there is something you taught me.")}</p>
          <form method="dialog"><button className="boton">{t("Cerrar", "Close")}</button></form>
        </div>
      </dialog>
    </>
  );
}
