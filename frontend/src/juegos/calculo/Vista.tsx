import { useState } from "react";
import { Contrarreloj } from "@/motor/Contrarreloj";
import { t } from "@/motor/idioma";
import type { PropsJuego } from "@/motor/tipos";
import { cuentas } from "./logica";

export default function Vista({ semilla, marcar, terminar }: PropsJuego) {
  const [lista] = useState(() => cuentas(semilla));
  return (
    <Contrarreloj
      preguntas={lista}
      marcar={marcar}
      terminar={terminar}
      correcta={(c) => String(c.correcta)}
      pintar={(c) => <p className="grande" style={{ whiteSpace: "nowrap", fontSize: "clamp(2.2rem, 10vw, 5.4rem)" }}>{c.texto}</p>}
      opciones={() => [
        { clave: "false", contenido: t("× Está mal", "× Wrong"), tecla: "ArrowLeft" },
        { clave: "true", contenido: t("✓ Está bien", "✓ Right"), tecla: "ArrowRight" },
      ]}
    />
  );
}
