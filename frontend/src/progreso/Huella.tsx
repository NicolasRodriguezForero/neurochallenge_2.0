import { useEffect, useMemo, useRef, useState } from "react";
import { FAMILIAS, juegoDe } from "@/motor/catalogo";
import { compartir } from "@/motor/compartir";
import { fechaLarga, t } from "@/motor/idioma";
import { marca, puntos } from "@/motor/puntaje";
import { aArchivo, dibujarHuella } from "./dibujarHuella";
import { totalDeRonda } from "./estadisticas";
import { deRonda, usePartidas } from "./partidas";

/** La figura del día, lista para compartir como imagen. */
export function Huella({ fecha }: { fecha: string }) {
  const lista = usePartidas();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [aviso, setAviso] = useState("");
  const total = totalDeRonda(lista, fecha);

  const datos = useMemo(() => {
    const vistos = new Set<string>();
    const css = getComputedStyle(document.documentElement);
    return {
      fecha,
      total,
      titulo: t(`Ronda del ${fechaLarga(fecha)}`, `Round of ${fechaLarga(fecha)}`),
      trozos: deRonda(lista, fecha)
        .filter((p) => juegoDe(p.juego) && !vistos.has(p.juego) && vistos.add(p.juego))
        .map((p) => {
          const j = juegoDe(p.juego)!;
          return {
            nombre: t(j.nombre),
            marca: marca(j, p.valor),
            puntos: puntos(j, p.valor),
            color: css.getPropertyValue(FAMILIAS[j.familia].color.slice(4, -1)).trim(),
          };
        }),
    };
  }, [lista, fecha, total]);

  useEffect(() => {
    let vivo = true;
    const pintar = () => vivo && lienzo.current && dibujarHuella(lienzo.current, datos);
    pintar();
    document.fonts?.load('800 40px "Plus Jakarta Sans Variable"').then(pintar, () => undefined);
    return () => {
      vivo = false;
    };
  }, [datos]);

  async function imagen(vertical: boolean) {
    const copia = document.createElement("canvas");
    dibujarHuella(copia, datos, vertical);
    return aArchivo(copia, `neurochallenge-${fecha}${vertical ? "-historia" : ""}.png`);
  }

  async function enviar() {
    const archivo = await imagen(true);
    setAviso(await compartir({
      files: [archivo],
      text: t(`Hice ${total} de 100 en la ronda de hoy.`, `I scored ${total} out of 100 in today's round.`),
      url: location.origin,
    }));
  }

  async function descargar() {
    const enlace = document.createElement("a");
    const archivo = await imagen(false);
    enlace.href = URL.createObjectURL(archivo);
    enlace.download = archivo.name;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 5000);
  }

  return (
    <div className="huella">
      <canvas
        ref={lienzo}
        role="img"
        aria-label={t(`Huella del día: ${total} de 100`, `Fingerprint of the day: ${total} out of 100`)}
      />
      <div className="acciones">
        <button className="boton" onClick={enviar}>{t("Compartir", "Share")}</button>
        <button className="boton sec" onClick={descargar}>{t("Descargar imagen", "Download image")}</button>
      </div>
      <p className="nota" role="status">{aviso}</p>
    </div>
  );
}
