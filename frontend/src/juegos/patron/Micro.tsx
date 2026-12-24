import { MicroOpciones } from "@/motor/MicroOpciones";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { Figura } from "./Figura";
import { preguntaDe } from "./logica";

const Vista = ({ semilla, resolver }: PropsMicro) => {
  const { serie, opciones, correcta } = preguntaDe(semilla, 1);
  return (
    <MicroOpciones
      resolver={resolver}
      opciones={opciones.map((f, i) => ({
        contenido: <span style={{ width: 100, display: "block" }}><Figura {...f} /></span>,
        bien: i === correcta,
        etiqueta: String(i + 1),
      }))}
    >
      <div className="serie">
        {serie.map((f, i) => <div key={i}><Figura {...f} /></div>)}
        <div className="falta">?</div>
      </div>
    </MicroOpciones>
  );
};

export default { orden: { es: "¿Cuál sigue?", en: "What's next?" }, Vista } satisfies Micro;
