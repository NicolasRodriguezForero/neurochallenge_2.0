import { useState } from "react";
import { Contrarreloj } from "@/motor/Contrarreloj";
import { t } from "@/motor/idioma";
import type { PropsJuego } from "@/motor/tipos";
import { COLORES, palabras } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [lista] = useState(() => palabras(semilla));
  return (
    <Contrarreloj
      preguntas={lista}
      marcar={marcar}
      terminar={terminar}
      correcta={(p) => String(p.tinta)}
      pintar={(p) => (
        <p className="grande" style={{ color: COLORES[p.tinta].valor }}>{t(COLORES[p.dice].nombre)}</p>
      )}
      opciones={() =>
        COLORES.map((c, i) => ({ clave: String(i), contenido: t(c.nombre), tecla: String(i + 1) }))
      }
    />
  );
}
