import { MicroOpciones } from "@/motor/MicroOpciones";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { cuentas } from "./logica";

const Vista = ({ semilla, resolver }: PropsMicro) => {
  const { texto, correcta } = cuentas(semilla, 8)[7];
  return (
    <MicroOpciones
      resolver={resolver}
      opciones={[
        { contenido: t("× Está mal", "× Wrong"), bien: !correcta },
        { contenido: t("✓ Está bien", "✓ Right"), bien: correcta },
      ]}
    >
      <p className="grande" style={{ whiteSpace: "nowrap", fontSize: "clamp(2.2rem, 10vw, 5rem)" }}>{texto}</p>
    </MicroOpciones>
  );
};

export default { orden: { es: "¿Está bien?", en: "Is it right?" }, Vista } satisfies Micro;
