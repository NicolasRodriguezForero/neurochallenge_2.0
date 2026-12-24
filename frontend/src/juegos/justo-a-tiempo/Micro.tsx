import { useEffect, useRef } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";

const MARGEN = 0.17;

function Vista({ tiempo, resolver }: PropsMicro) {
  const anillo = useRef<HTMLDivElement>(null);
  const animacion = useRef<Animation>(null);
  useEffect(() => {
    animacion.current = anillo.current!.animate(
      { transform: ["scale(2.8)", "scale(0)"] },
      { duration: tiempo * 0.95, fill: "both" }
    );
  }, [tiempo]);
  function tocar() {
    const a = animacion.current!;
    a.pause();
    const escala = 2.8 * (1 - Number(a.currentTime) / (tiempo * 0.95));
    resolver(Math.abs(escala - 1) <= MARGEN);
  }
  return (
    <button className="lleno" aria-label={t("Detener", "Stop")} {...alTocar(tocar)}>
      <div className="anillo meta" />
      <div ref={anillo} className="anillo" />
    </button>
  );
}

export default { orden: { es: "Que coincidan", en: "Make them meet" }, Vista } satisfies Micro;
