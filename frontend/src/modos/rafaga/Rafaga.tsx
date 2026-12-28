import { useEffect, useRef, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { deJuego, partidas } from "@/progreso/partidas";
import { cargarMicros, colorDe, juegoDe } from "@/motor/catalogo";
import { Cierre } from "@/motor/Cierre";
import { useConfig } from "@/motor/config";
import { compartir } from "@/motor/compartir";
import { pedirFirma, type Firma } from "@/motor/firma";
import { guardar } from "@/motor/guardar";
import { t } from "@/motor/idioma";
import { mejorDe } from "@/motor/puntaje";
import { useReloj, useUltima } from "@/motor/reloj";
import { afinar, sonar } from "@/motor/sonido";
import type { Micro } from "@/motor/tipos";
import { Vidas } from "@/motor/Vidas";
import { semillaNueva } from "@/motor/azar";
import rafaga from "./definicion";
import { serie, tiempoDe, VIDAS } from "./logica";

type Pieza = Micro & { slug: string };

/** Todo el modo: invitación, microjuegos encadenados y resultado. */
export function Rafaga() {
  const { user } = useAuth();
  const { apagados } = useConfig();
  const [micros, setMicros] = useState<Pieza[] | null>(null);
  const [fallo, setFallo] = useState(false);
  const [partida, setPartida] = useState<{ semilla: string; firma: Firma | null } | null>(null);
  const [fin, setFin] = useState<{ valor: number; record: boolean } | null>(null);
  const [aviso, setAviso] = useState("");
  const firma = useRef<Promise<Firma | null>>(null);

  useEffect(() => {
    cargarMicros(apagados).then(setMicros, () => setFallo(true));
  }, [apagados]);
  useEffect(() => {
    firma.current = pedirFirma(rafaga.slug, "rafaga");
  }, []);

  async function empezar() {
    const espera = new Promise<null>((listo) => setTimeout(() => listo(null), 700));
    const lista = await Promise.race([firma.current, espera]);
    setAviso("");
    setFin(null);
    setPartida({ semilla: lista?.semilla ?? semillaNueva(), firma: lista });
  }

  function terminar(valor: number) {
    const antes = deJuego(partidas(), rafaga.slug).map((p) => p.valor);
    setFin({ valor, record: antes.length > 0 && valor > mejorDe(rafaga, antes) });
    void guardar({ juego: rafaga.slug, modo: "rafaga", valor, firma: partida!.firma, conCuenta: !!user });
    firma.current = pedirFirma(rafaga.slug, "rafaga");
  }

  if (partida && !fin && micros)
    return <Encadenado key={partida.semilla} semilla={partida.semilla} micros={micros} terminar={terminar} />;

  if (fin) {
    const mejor = mejorDe(rafaga, deJuego(partidas(), rafaga.slug).map((p) => p.valor));
    return (
      <div className="escenario">
        <Cierre
          juego={rafaga}
          valor={fin.valor}
          record={fin.record}
          color="var(--ya)"
          detalle={<p style={{ marginTop: 14 }}>{t(`Tu mejor ráfaga: ${mejor}.`, `Your best rush: ${mejor}.`)}</p>}
        >
          <div className="acciones">
            <button className="boton" autoFocus onClick={empezar}>{t("Otra ráfaga", "Another rush")}</button>
            <button
              className="boton sec"
              onClick={async () =>
                setAviso(await compartir({
                  text: t(`Llegué a ${fin.valor} en la Ráfaga de NeuroChallenge.`, `I reached ${fin.valor} in NeuroChallenge Rush.`),
                  url: `${location.origin}/rafaga`,
                }))
              }
            >
              {t("Compartir", "Share")}
            </button>
            <p className="nota" role="status" style={{ width: "100%" }}>{aviso}</p>
          </div>
        </Cierre>
      </div>
    );
  }

  return (
    <div className="escenario rafaga-inicio">
      <div className="lamina">
        <span className="franjas" aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <h1>{t("Cinco segundos. Tres vidas.", "Five seconds. Three lives.")}</h1>
        <div className="pie">
          <p>{t(`${micros?.length ?? 15} microjuegos, uno tras otro y cada vez más rápido. Antes de cada uno lees qué hacer. Si fallas tres, se acaba.`, `${micros?.length ?? 15} micro games, one after another and faster every time. You read what to do before each one. Miss three and it ends.`)}</p>
          {fallo
            ? <strong>{t("No se pudo descargar. Recarga la página.", "Couldn't load. Refresh the page.")}</strong>
            : <button className="boton ya" disabled={!micros} onClick={empezar}>{micros ? t("Empezar", "Start") : t("Preparando", "Getting ready")}</button>}
        </div>
      </div>
    </div>
  );
}

interface Props {
  semilla: string;
  micros: Pieza[];
  terminar: (valor: number) => void;
}

function Encadenado({ semilla, micros, terminar }: Props) {
  const [orden] = useState(() => serie(semilla, micros.map((m) => m.slug)));
  const [n, setN] = useState(0);
  const [vidas, setVidas] = useState(VIDAS);
  const [aciertos, setAciertos] = useState(0);
  const [fase, setFase] = useState<"orden" | "juega" | "bien" | "mal">("orden");
  const reloj = useReloj();
  const micro = micros.find((m) => m.slug === orden[n])!;
  const juego = juegoDe(micro.slug)!;
  const clave = `${semilla}:${n}`;
  const tiempo = tiempoDe(n);

  const resolver = useUltima((gano: boolean) => {
    if (fase !== "juega") return;
    reloj.cancelar();
    sonar(gano ? "bien" : "mal", aciertos % 10);
    const quedan = vidas - (gano ? 0 : 1);
    const total = aciertos + (gano ? 1 : 0);
    setVidas(quedan);
    setAciertos(total);
    setFase(gano ? "bien" : "mal");
    reloj.luego(gano ? 420 : 800, () => {
      if (!quedan) return terminar(total);
      setN(n + 1);
      setFase("orden");
    });
  });

  useEffect(() => {
    if (fase === "orden") {
      afinar(juego.familia);
      reloj.luego(Math.max(650, 1100 - n * 15), () => setFase("juega"));
    }
    if (fase === "juega") reloj.luego(tiempo, () => resolver(!!micro.aguantar?.(clave)));
  }, [fase, n, tiempo, clave, micro, juego, reloj, resolver]);

  return (
    <div className="escenario" style={{ "--color": colorDe(juego) } as React.CSSProperties}>
      <p className="marcador">{aciertos}</p>
      <Vidas quedan={vidas} total={VIDAS} />
      {fase === "orden" ? (
        <div className="lamina color entra" key={n}>
          <h1 style={{ marginTop: 30 }}>{t(micro.orden)}</h1>
          {n > 0 && n % 5 === 0 && <p><strong>{t("Más rápido", "Faster")}</strong></p>}
        </div>
      ) : (
        <>
          <div className="capa" style={{ pointerEvents: fase === "juega" ? undefined : "none" }}>
            <micro.Vista key={clave} semilla={clave} tiempo={tiempo} resolver={resolver} />
          </div>
          {fase === "juega" && <i className="mecha" style={{ animationDuration: `${tiempo}ms` }} />}
          {fase !== "juega" && <div className={`veredicto ${fase}`} role="status">{fase === "bien" ? "✓" : "×"}</div>}
        </>
      )}
    </div>
  );
}
