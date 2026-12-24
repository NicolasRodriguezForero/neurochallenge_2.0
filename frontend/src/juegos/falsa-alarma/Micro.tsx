import { useState } from "react";
import { crearAzar } from "@/motor/azar";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";

const esCirculo = (semilla: string) => crearAzar(semilla)() < 0.55;

function Vista({ semilla, resolver }: PropsMicro) {
  const [circulo] = useState(() => esCirculo(semilla));
  return (
    <button className="lleno centro" aria-label={t("Tocar", "Tap")} {...alTocar(() => resolver(circulo))}>
      <span className={`figura entra ${circulo ? "circulo" : "cuadrado"}`} />
    </button>
  );
}

export default {
  orden: { es: "Solo el círculo", en: "Only the circle" },
  aguantar: (semilla) => !esCirculo(semilla),
  Vista,
} satisfies Micro;
