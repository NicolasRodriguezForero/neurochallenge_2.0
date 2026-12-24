import { useCallback, useEffect, useRef, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { deJuego, partidas, type Modo } from "@/progreso/partidas";
import { colorDe, precargar, VARIANTES } from "./catalogo";
import { Cierre } from "./Cierre";
import { Dibujo } from "./Dibujo";
import { alTocar } from "./entrada";
import { pedirFirma, vigente, type Firma } from "./firma";
import { guardar } from "./guardar";
import { t } from "./idioma";
import { esMejor, marca, mejorDe } from "./puntaje";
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
  /** En la portada el fondo es oscuro y no hay catálogo detrás. */
  portada?: boolean;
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
export function Partida({ juego, modo = "practica", fecha, variante, reto, portada, siguiente }: Props) {
  const { user } = useAuth();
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
    return (
      <div className="escenario">
        <Cierre
          juego={juego}
          valor={hecho.valor}
          record={hecho.record || !!gano}
          color={color}
          detalle={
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
          }
        >
          {modo !== "semana" && historia.length > 0 && <Regla juego={juego} valores={historia} />}
          <div className="acciones">
            {siguiente ?? (
              <button className="boton" autoFocus onClick={empezar}>{t("Jugar otra vez", "Play again")}</button>
            )}
            {hecho.firma && modo !== "semana" && modo !== "diaria" && (
              <Retar juego={juego} valor={hecho.valor} firma={hecho.firma} recorrido={hecho.recorrido} />
            )}
          </div>
        </Cierre>
      </div>
    );
  }

  const esDisco = portada && juego.slug === "reaccion";
  return (
    <button
      className="escenario"
      style={{ "--color": color } as React.CSSProperties}
      {...alTocar(empezar)}
    >
      <span className={`lamina ${portada ? "" : "color"}`}>
        {esDisco ? <span className="disco" /> : <Dibujo slug={juego.slug} />}
        {portada ? <h1>{t(juego.gancho)}</h1> : <h2 className="gancho">{t(juego.gancho)}</h2>}
        <span className="pie">
          <span>
            <p>{t(juego.accion)}</p>
            {variante && <p><strong>{t(VARIANTES[variante].regla)}</strong></p>}
            {reto && <p><strong>{t(`${reto.nombre} hizo ${marca(juego, reto.valor)}.`, `${reto.nombre} got ${marca(juego, reto.valor)}.`)}</strong></p>}
          </span>
          <strong>{t("Toca para empezar", "Tap to start")}</strong>
        </span>
      </span>
    </button>
  );
}
