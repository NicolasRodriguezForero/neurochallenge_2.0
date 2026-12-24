import { useEffect, useState } from "react";
import { barajar, crearAzar } from "@/motor/azar";
import { MicroOpciones } from "@/motor/MicroOpciones";
import type { Micro, PropsMicro } from "@/motor/tipos";
import { numeroDe } from "./logica";

function preparar(semilla: string) {
  const numero = numeroDe(semilla, 4, 0);
  const [a, b, c, d] = numero;
  // Las falsas son el mismo número con dos cifras vecinas cambiadas de lugar
  return { numero, opciones: barajar(crearAzar(semilla), [numero, b + a + c + d, a + c + b + d, a + b + d + c]) };
}

function Vista({ semilla, tiempo, resolver }: PropsMicro) {
  const [{ numero, opciones }] = useState(() => preparar(semilla));
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setVisible(false), tiempo * 0.32);
    return () => clearTimeout(id);
  }, [tiempo]);
  if (visible) return <div className="centro"><p className="grande">{numero}</p></div>;
  return (
    <MicroOpciones resolver={resolver} opciones={opciones.map((o) => ({ contenido: o, bien: o === numero }))}>
      <p className="grande">?</p>
    </MicroOpciones>
  );
}

export default { orden: { es: "Recuerda el número", en: "Remember the number" }, Vista } satisfies Micro;
