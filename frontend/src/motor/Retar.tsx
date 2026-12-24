import { useState } from "react";
import useAuth from "@/hooks/useAuth";
import { ajustar, useAjustes } from "./ajustes";
import { mensajeDe, pedir } from "./api";
import { compartir } from "./compartir";
import { entradaActual } from "./entrada";
import type { Firma } from "./firma";
import { t } from "./idioma";
import { marca } from "./puntaje";
import type { Definicion, Punto } from "./tipos";

interface Props {
  juego: Definicion;
  valor: number;
  firma: Firma;
  recorrido: Punto[];
}

/** Crea un enlace para que otra persona intente superar esta marca. */
export function Retar({ juego, valor, firma, recorrido }: Props) {
  const { user } = useAuth();
  const { apodo } = useAjustes();
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState(user?.username ?? apodo);
  const [aviso, setAviso] = useState("");

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    setAviso(t("Creando el enlace", "Creating the link"));
    ajustar({ apodo: nombre });
    try {
      const { id } = await pedir<{ id: string }>("/retos", "POST", {
        token: firma.token, valor, nombre, entrada: entradaActual(),
        recorrido: juego.fantasma && recorrido.length ? recorrido : null,
      });
      setAviso(
        await compartir({
          text: t(
            `Hice ${marca(juego, valor)} en ${juego.nombre.es}. ¿Me superas?`,
            `I got ${marca(juego, valor)} in ${juego.nombre.en}. Can you beat me?`
          ),
          url: `${location.origin}/r/${id}`,
        })
      );
    } catch (error) {
      setAviso(mensajeDe(error));
    }
  }

  if (!abierto)
    return <button className="boton sec" onClick={() => setAbierto(true)}>{t("Retar a alguien", "Challenge someone")}</button>;
  return (
    <form className="acciones" style={{ alignItems: "end" }} onSubmit={crear}>
      <label className="campo">
        <span>{t("¿Quién reta?", "Who is challenging?")}</span>
        <input autoFocus required maxLength={20} value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </label>
      <button className="boton">{t("Compartir reto", "Share challenge")}</button>
      <p className="nota" role="status" style={{ width: "100%" }}>{aviso}</p>
    </form>
  );
}
