import { MicroOpciones } from "@/motor/MicroOpciones";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { Figura } from "./Figura";
import { crear, FIGURAS, pesar } from "./logica";

const Vista = ({ semilla, resolver }: PropsMicro) => {
  const { pesos, pesajes } = crear(semilla, 4);
  const p = pesajes[3];
  const [a, b] = [pesar(pesos, p.izquierda), pesar(pesos, p.derecha)];
  const lado = (figuras: typeof p.izquierda) => (
    <span style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
      {figuras.map((f, i) => <Figura key={i} forma={f} />)}
    </span>
  );
  return (
    <MicroOpciones resolver={resolver} opciones={[{ contenido: lado(p.izquierda), bien: a > b }, { contenido: lado(p.derecha), bien: b > a }]}>
      <div className="leyenda grande" style={{ fontSize: "1.8rem" }}>
        {FIGURAS.map((f) => <span key={f}><Figura forma={f} /> {pesos[f]}</span>)}
      </div>
    </MicroOpciones>
  );
};

export default { orden: { es: "El que pese más", en: "The heavier one" }, Vista } satisfies Micro;
