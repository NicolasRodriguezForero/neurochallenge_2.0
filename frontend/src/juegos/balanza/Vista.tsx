import { useState } from "react";
import { Contrarreloj } from "@/motor/Contrarreloj";
import { t } from "@/motor/idioma";
import type { PropsJuego } from "@/motor/tipos";
import { Figura } from "./Figura";
import { crear, FIGURAS, pesar } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [{ pesos, pesajes }] = useState(() => crear(semilla));
  return (
    <Contrarreloj
      preguntas={pesajes}
      marcar={marcar}
      terminar={terminar}
      envoltura="platos"
      correcta={(p) => (pesar(pesos, p.izquierda) > pesar(pesos, p.derecha) ? "izquierda" : "derecha")}
      pintar={() => (
        <div className="leyenda">
          {FIGURAS.map((f) => (
            <span key={f}><Figura forma={f} /> {pesos[f]}</span>
          ))}
        </div>
      )}
      opciones={(p) =>
        (["izquierda", "derecha"] as const).map((lado) => ({
          clave: lado,
          clase: "plato",
          tecla: lado === "izquierda" ? "ArrowLeft" : "ArrowRight",
          etiqueta: `${lado === "izquierda" ? t("Izquierda", "Left") : t("Derecha", "Right")}: ${p[lado].join(", ")}`,
          contenido: p[lado].map((f, i) => <Figura key={i} forma={f} />),
        }))
      }
    />
  );
}
