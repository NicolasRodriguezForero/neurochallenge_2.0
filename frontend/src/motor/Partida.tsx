import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { deJuego, deRonda, partidas, type Modo } from "@/progreso/partidas";
import { colorDe, fechaDe, precargar, rondaDe, VARIANTES } from "./catalogo";
import { useJuegos } from "./config";
import { Cierre } from "./Cierre";
import { Dibujo } from "./Dibujo";
import { pedirFirma, vigente, type Firma } from "./firma";
import { guardar } from "./guardar";
import { t } from "./idioma";
import { esMejor, marca, mejorDe, puntos, veredicto } from "./puntaje";
import { Regla } from "./Regla";
import { Retar } from "./Retar";
import { semillaNueva } from "./azar";
import { Tablero } from "./Tablero";
import type { Definicion, Punto, Variante } from "./tipos";

export interface Reto {
  id: string;
  juego: string;
  semilla: string;
  valor: number;
  nombre: string;
  recorrido: Punto[] | null;
}

interface Props {
  juego: Definicion;
  modo?: Modo;
  /** Solo en la ronda diaria y la semana. */
  fecha?: string;
  variante?: Variante;
  reto?: Reto;
  /** Va antes del nombre: "Juego 1 de 3". */
  lugar?: string;
  /** Botones propios del cierre, en lugar de repetir. */
  siguiente?: React.ReactNode;
}

interface Hecho {
  valor: number;
  record: boolean;
  recorrido: Punto[];
  firma: Firma | null;
}

/** Una partida completa: invitación, juego y resultado. */
export function Partida({ juego, modo = "practica", fecha, variante, reto, lugar, siguiente }: Props) {
  const { user } = useAuth();
  const juegos = useJuegos();
  const [fase, setFase] = useState<"inicio" | "jugando" | "fin">("inicio");
  const [semilla, setSemilla] = useState("");
  const [hecho, setHecho] = useState<Hecho | null>(null);
  const [percentil, setPercentil] = useState<number | null>(null);
  const firma = useRef<Promise<Firma | null>>(null);
  const enJuego = useRef<Firma | null>(null);
  const preparando = useRef(false);

  const pedirOtra = useCallback(
    () => (firma.current = pedirFirma(juego.slug, modo, { fecha, reto: reto?.id })),
    [juego.slug, modo, fecha, reto?.id]
  );

  useEffect(() => {
    void precargar(juego.slug);
    void pedirOtra();
  }, [juego.slug, pedirOtra]);

  async function empezar() {
    if (preparando.current) return;
    preparando.current = true;
    // Si el servidor tarda, se juega igual: la marca queda solo en este navegador
    const espera = new Promise<null>((listo) => setTimeout(() => listo(null), 700));
    let lista = await Promise.race([firma.current, espera]);
    if (lista && !vigente(lista)) lista = await Promise.race([pedirOtra(), espera]);
    enJuego.current = lista;
    setSemilla(
      modo === "diaria" ? `${fecha}:${juego.slug}` : (reto?.semilla ?? lista?.semilla ?? semillaNueva())
    );
    setPercentil(null);
    setFase("jugando");
    // La explicación puede ser más alta que la pantalla: el juego empieza arriba
    window.scrollTo({ top: 0 });
    preparando.current = false;
  }

  const terminar = useCallback(
    (valor: number, recorrido: Punto[]) => {
      const antes = deJuego(partidas(), juego.slug).map((p) => p.valor);
      const record = modo !== "semana" && antes.length > 0 && esMejor(juego, valor, mejorDe(juego, antes));
      setHecho({ valor, record, recorrido, firma: enJuego.current });
      setFase("fin");
      void guardar({ juego: juego.slug, modo, valor, fecha, firma: enJuego.current, conCuenta: !!user }).then(setPercentil);
      if (modo !== "diaria") void pedirOtra();
    },
    [juego, modo, fecha, user, pedirOtra]
  );

  const color = colorDe(juego);

  if (fase === "jugando")
    return (
      <Tablero juego={juego} semilla={semilla} corta={modo === "diaria"} variante={variante} fantasma={reto?.recorrido ?? undefined} terminar={terminar}>
        {modo !== "diaria" && (
          <button className="boton liso salir" onClick={() => setFase("inicio")}>{t("Salir", "Quit")}</button>
        )}
      </Tablero>
    );

  if (fase === "fin" && hecho) {
    const historia = deJuego(partidas(), juego.slug).slice(-20).map((p) => p.valor);
    const gano = reto && esMejor(juego, hecho.valor, reto.valor);
    const empate = reto && hecho.valor === reto.valor;
    const puntaje = puntos(juego, hecho.valor);
    const hoy = fechaDe();
    // Quien vino a practicar un juego de la ronda necesita el camino de vuelta
    const faltaEnRonda = modo === "practica" && rondaDe(hoy).includes(juego) && !deRonda(partidas(), hoy).some((p) => p.juego === juego.slug);
    const otro = juegos[(juegos.indexOf(juego) + 1) % juegos.length];
    return (
      <div className="escenario">
        <Cierre
          juego={juego}
          valor={hecho.valor}
          record={hecho.record || !!gano}
          color={color}
          detalle={
            <>
              <p className="veredicto-final">
                <strong>{veredicto(puntaje)}.</strong> {t(`Son ${puntaje} puntos de 100.`, `That's ${puntaje} points out of 100.`)}
              </p>
              <p className="nota">
                {juego.unidad.es.startsWith("ms") && t("ms son milisegundos: 1000 hacen un segundo. ", "ms means milliseconds: 1000 make one second. ")}
                {juego.menorEsMejor ? t("Aquí, mientras menos, mejor.", "Here, less is better.") : t("Aquí, mientras más, mejor.", "Here, more is better.")}
              </p>
              <p style={{ marginTop: 14, fontSize: "1.1rem" }}>
                {reto
                  ? gano
                    ? t(`Le ganaste a ${reto.nombre}, que hizo ${marca(juego, reto.valor)}.`, `You beat ${reto.nombre}, who got ${marca(juego, reto.valor)}.`)
                    : empate
                      ? t(`Empate con ${reto.nombre}.`, `Tied with ${reto.nombre}.`)
                      : t(`${reto.nombre} sigue adelante con ${marca(juego, reto.valor)}.`, `${reto.nombre} is still ahead with ${marca(juego, reto.valor)}.`)
                  : percentil !== null
                    ? t(`Mejor que el ${percentil} % de quienes juegan.`, `Better than ${percentil}% of players.`)
                    : historia.length > 1
                      ? t(`Tu mejor marca es ${marca(juego, mejorDe(juego, historia))}.`, `Your best is ${marca(juego, mejorDe(juego, historia))}.`)
                      : t("Es tu primera marca. Ya hay algo que superar.", "Your first mark. Now there's something to beat.")}
              </p>
            </>
          }
        >
          {modo !== "semana" && historia.length > 1 && <Regla juego={juego} valores={historia} />}
          <div className="acciones">
            {siguiente ?? (
              <button className="boton" autoFocus onClick={empezar}>{t("Jugar otra vez", "Play again")}</button>
            )}
            {hecho.firma && modo !== "semana" && modo !== "diaria" && (
              <Retar juego={juego} valor={hecho.valor} firma={hecho.firma} recorrido={hecho.recorrido} />
            )}
            {faltaEnRonda && <Link to="/ronda" className="boton sec">{t("Ir a la ronda de hoy", "Go to today's round")}</Link>}
            {!siguiente && !faltaEnRonda && modo !== "semana" && otro && otro !== juego && (
              <Link to="/juegos/$slug" params={{ slug: otro.slug }} className="boton sec">{t(`Siguiente: ${otro.nombre.es}`, `Next: ${otro.nombre.en}`)}</Link>
            )}
          </div>
        </Cierre>
      </div>
    );
  }

  // Solo el botón empieza: si bastara con tocar la lámina, desplazarse en el teléfono abriría el juego
  return (
    <div className="escenario presentacion" style={{ "--color": color } as React.CSSProperties}>
      <div className="titulo">
        <p className="etiqueta">{lugar && `${lugar} · `}{t(juego.nombre)}</p>
        <h2 className="gancho">{t(juego.gancho)}</h2>
      </div>
      <Dibujo slug={juego.slug} />
      <div className="como">
        <h3>{t("Cómo se juega", "How to play")}</h3>
        <ol>
          {juego.pasos.map((paso) => <li key={paso.es}>{t(paso)}</li>)}
        </ol>
        <p>{t(juego.termina)}</p>
        {variante && <p><strong>{t(VARIANTES[variante].regla)}</strong></p>}
        {reto && <p><strong>{t(`${reto.nombre} hizo ${marca(juego, reto.valor)}.`, `${reto.nombre} got ${marca(juego, reto.valor)}.`)}</strong></p>}
        {modo === "diaria" && <p><strong>{t("En la ronda se juega una sola vez.", "In the round you get one try.")}</strong></p>}
      </div>
      <div className="acciones">
        <button className="boton oscuro" onClick={empezar}>{t("Empezar", "Start")}</button>
        {modo === "diaria" && (
          <Link to="/juegos/$slug" params={{ slug: juego.slug }} className="boton contorno">{t("Practicar primero", "Practice first")}</Link>
        )}
      </div>
    </div>
  );
}
