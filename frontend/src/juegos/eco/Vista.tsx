import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useReloj, useUltima } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { ATRAS, esEco, puntuar, serie, TOTAL } from "./logica";

const TRAZOS = [
  <circle key="0" cx="50" cy="50" r="40" />,
  <rect key="1" x="12" y="12" width="76" height="76" rx="8" />,
  <path key="2" d="M50 8l44 80H6z" />,
  <path key="3" d="M36 8h28v28h28v28H64v28H36V64H8V36h28z" />,
  <path key="4" d="M50 4l46 46-46 46L4 50z" />,
  <path key="5" d="M6 34a44 44 0 0 0 88 0z" transform="translate(0 6)" />,
];

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [lista] = useState(() => serie(semilla));
  const [paso, setPaso] = useState(0);
  const [visible, setVisible] = useState(true);
  const [aviso, setAviso] = useState<"" | "bien" | "mal">("");
  const avisos = useRef(new Set<number>());
  const reloj = useReloj();
  const fin = useUltima(terminar);

  useEffect(() => {
    marcar(`${paso + 1} / ${TOTAL}`);
    setVisible(true);
    setAviso("");
    reloj.luego(1300, () => setVisible(false));
    reloj.luego(1800, () => {
      if (paso + 1 === TOTAL) fin(puntuar(lista, avisos.current));
      else setPaso(paso + 1);
    });
    return reloj.cancelar;
  }, [paso, lista, marcar, reloj, fin]);

  function avisar() {
    if (paso < ATRAS || avisos.current.has(paso)) return;
    avisos.current.add(paso);
    const bien = esEco(lista, paso);
    sonar(bien ? "bien" : "mal", 3);
    setAviso(bien ? "bien" : "mal");
  }

  return (
    <div className="columna">
      <svg key={paso} viewBox="0 0 100 100" className="entra" fill="var(--color)" role="img" aria-label={t(`Figura ${lista[paso] + 1}`, `Shape ${lista[paso] + 1}`)} style={{ width: "clamp(130px, 36vmin, 230px)", visibility: visible ? "visible" : "hidden" }}>
        {TRAZOS[lista[paso]]}
      </svg>
      <button className={`opcion ${aviso}`} style={{ width: "min(100%, 420px)" }} {...alTocar(avisar)}>
        {paso < ATRAS ? t("Solo mira las dos primeras", "Just watch the first two") : t("Igual a la de hace dos", "Same as two ago")}
      </button>
    </div>
  );
}
