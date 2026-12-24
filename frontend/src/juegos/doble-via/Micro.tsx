import { MicroOpciones } from "@/motor/MicroOpciones";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { Flecha } from "./Flecha";
import { correcta, senales } from "./logica";

const Vista = ({ semilla, resolver }: PropsMicro) => {
  const senal = senales(semilla, 4)[3];
  return (
    <MicroOpciones
      resolver={resolver}
      opciones={(["izquierda", "derecha"] as const).map((lado) => ({
        contenido: lado === "izquierda" ? "←" : "→",
        etiqueta: lado === "izquierda" ? t("Izquierda", "Left") : t("Derecha", "Right"),
        bien: correcta(senal) === lado,
      }))}
    >
      <Flecha {...senal} />
    </MicroOpciones>
  );
};

export default { orden: { es: "Hueca, al contrario", en: "Hollow means opposite" }, Vista } satisfies Micro;
