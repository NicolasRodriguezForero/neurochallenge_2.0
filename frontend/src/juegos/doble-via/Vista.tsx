import { useState } from "react";
import { Contrarreloj } from "@/motor/Contrarreloj";
import { t } from "@/motor/idioma";
import type { PropsJuego } from "@/motor/tipos";
import { Flecha } from "./Flecha";
import { correcta, senales } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [lista] = useState(() => senales(semilla));
  return (
    <Contrarreloj
      preguntas={lista}
      marcar={marcar}
      terminar={terminar}
      correcta={correcta}
      pintar={(s) => (
        <div style={{ textAlign: "center" }}>
          <Flecha {...s} />
          <p className="nota">{s.hueca ? t("Hueca: al contrario", "Hollow: opposite") : t("Llena: su lado", "Solid: its side")}</p>
        </div>
      )}
      opciones={() => [
        { clave: "izquierda", contenido: "←", tecla: "ArrowLeft", etiqueta: t("Izquierda", "Left") },
        { clave: "derecha", contenido: "→", tecla: "ArrowRight", etiqueta: t("Derecha", "Right") },
      ]}
    />
  );
}
