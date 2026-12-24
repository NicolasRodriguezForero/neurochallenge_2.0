import { MicroOpciones } from "@/motor/MicroOpciones";
import { t } from "@/motor/idioma";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { COLORES, palabras } from "./logica";

const Vista = ({ semilla, resolver }: PropsMicro) => {
  const { dice, tinta } = palabras(semilla, 1)[0];
  return (
    <MicroOpciones resolver={resolver} opciones={COLORES.map((c, i) => ({ contenido: t(c.nombre), bien: i === tinta }))}>
      <p className="grande" style={{ color: COLORES[tinta].valor }}>{t(COLORES[dice].nombre)}</p>
    </MicroOpciones>
  );
};

export default { orden: { es: "El color de la tinta", en: "The ink color" }, Vista } satisfies Micro;
