import { useEffect, useState } from "react";
import { crearAzar } from "@/motor/azar";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";

function Vista({ semilla, tiempo, resolver }: PropsMicro) {
  const [ya, setYa] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setYa(true), tiempo * (0.25 + crearAzar(semilla)() * 0.3));
    return () => clearTimeout(id);
  }, [semilla, tiempo]);
  return (
    <button className={`lleno grande ${ya ? "estado-ya" : "estado-espera"}`} {...alTocar(() => resolver(ya))}>
      {ya ? t("¡Ya!", "Now!") : t("Espera", "Wait")}
    </button>
  );
}

export default { orden: { es: "Espera el verde", en: "Wait for green" }, Vista } satisfies Micro;
