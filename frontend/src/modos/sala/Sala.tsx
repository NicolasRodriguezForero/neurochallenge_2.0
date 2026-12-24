import { useCallback, useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { ajustar, useAjustes } from "@/motor/ajustes";
import { ErrorApi, mensajeDe } from "@/motor/api";
import { colorDe, juegoDe, precargar } from "@/motor/catalogo";
import { compartir } from "@/motor/compartir";
import { Dibujo } from "@/motor/Dibujo";
import { t } from "@/motor/idioma";
import { marca } from "@/motor/puntaje";
import { sonar } from "@/motor/sonido";
import { Tablero } from "@/motor/Tablero";
import { useSala, type EstadoSala, type Jugador } from "./useSala";

export function Sala({ codigo, pantalla }: { codigo: string; pantalla: boolean }) {
  const { user } = useAuth();
  const { apodo } = useAjustes();
  const [borrador, setBorrador] = useState(user?.username.slice(0, 16) ?? apodo);
  const [nombre, setNombre] = useState<string | null>(null);
  const { estado, yo, error, conectado, enviar } = useSala(codigo, nombre, pantalla);
  const [enviada, setEnviada] = useState(0);
  const terminar = useCallback(
    (valor: number) => {
      enviar({ t: "valor", valor });
      setEnviada((n) => n + 1);
    },
    [enviar]
  );

  useEffect(() => {
    if (estado?.juego) void precargar(estado.juego);
    if (estado?.fase === "cuenta") setEnviada(0);
  }, [estado?.juego, estado?.fase]);

  if (error)
    return (
      <section className="vista">
        <h1>{t("No se pudo entrar", "Couldn't join")}</h1>
        <p className="aviso mal" role="alert" style={{ margin: "20px 0" }}>{mensajeDe(new ErrorApi(error))}</p>
        <button className="boton" onClick={() => location.reload()}>{t("Intentar de nuevo", "Try again")}</button>
      </section>
    );

  if (nombre === null && !pantalla)
    return (
      <form
        className="vista estrecha"
        onSubmit={(e) => {
          e.preventDefault();
          ajustar({ apodo: borrador });
          setNombre(borrador);
        }}
      >
        <h1>{t("Sala", "Room")} {codigo}</h1>
        <label className="campo">
          <span>{t("¿Cómo te llamas?", "What's your name?")}</span>
          <input required autoFocus maxLength={16} value={borrador} onChange={(e) => setBorrador(e.target.value)} />
        </label>
        <button className="boton">{t("Entrar", "Join")}</button>
      </form>
    );

  if (!estado) return <p className="vista nota">{t("Entrando a la sala", "Joining the room")}</p>;

  const mio = estado.jugadores.find((j) => j.id === yo);
  const juego = estado.juego ? juegoDe(estado.juego) : undefined;
  const jugando = estado.fase === "jugando" && mio && !mio.termino && !enviada && juego && estado.semilla;

  return (
    <section className={pantalla ? "sala-pantalla" : ""}>
      {!conectado && <p className="aviso mal" role="alert">{t("Se perdió la conexión. Volviendo a entrar.", "Connection lost. Rejoining.")}</p>}
      {jugando ? (
        <Tablero key={estado.semilla} juego={juego} semilla={estado.semilla} corta terminar={terminar} />
      ) : estado.fase === "espera" ? (
        <Espera estado={estado} mio={mio} pantalla={pantalla} empezar={() => enviar({ t: "empezar" })} />
      ) : estado.fase === "cuenta" && juego ? (
        <Cuenta key={estado.ronda} estado={estado} />
      ) : (
        <Posiciones estado={estado} yo={yo} pantalla={pantalla} otra={mio?.anfitrion ? () => enviar({ t: "empezar" }) : undefined} />
      )}
    </section>
  );
}

function Espera({ estado, mio, pantalla, empezar }: { estado: EstadoSala; mio?: Jugador; pantalla: boolean; empezar: () => void }) {
  const [aviso, setAviso] = useState("");
  const enlace = `${location.origin}/sala/${estado.codigo}`;
  const cupo = estado.tipo === "duelo" ? 2 : 8;
  const pocos = estado.jugadores.length < 2;
  return (
    <div className="vista">
      <p className="nota">{estado.tipo === "duelo" ? t("Duelo, al mejor de 5", "Duel, best of 5") : t(`Sala de ${estado.rondas} rondas`, `Room, ${estado.rondas} rounds`)}</p>
      <h1 className="codigo">{estado.codigo}</h1>
      <p>{t("Entra en", "Join at")} <strong>{location.host}/sala</strong> {t("con este código.", "with this code.")}</p>
      <ul className="jugadores">
        {Array.from({ length: cupo }, (_, i) => {
          const j = estado.jugadores[i];
          return <li key={j?.id ?? i} className={j ? "entra" : "libre"}>{j ? j.nombre : t("Libre", "Open")}</li>;
        })}
      </ul>
      <div className="acciones">
        {mio?.anfitrion && (
          <button className="boton" disabled={pocos} onClick={empezar}>
            {pocos ? t("Falta alguien más", "Waiting for someone") : t("Empezar", "Start")}
          </button>
        )}
        <button className="boton sec" onClick={async () => setAviso(await compartir({ text: t("Entra a mi sala de NeuroChallenge", "Join my NeuroChallenge room"), url: enlace }))}>
          {t("Invitar", "Invite")}
        </button>
        {!pantalla && <a className="boton sec" href={`/sala/${estado.codigo}?pantalla=1`} target="_blank" rel="noreferrer">{t("Abrir en pantalla grande", "Open on a big screen")}</a>}
      </div>
      <p className="nota" role="status" style={{ marginTop: 14 }}>
        {aviso || (!pantalla && !mio?.anfitrion && t("Empieza quien abrió la sala.", "Whoever opened the room starts it."))}
      </p>
    </div>
  );
}

function Cuenta({ estado }: { estado: EstadoSala }) {
  const juego = juegoDe(estado.juego!)!;
  const [quedan, setQuedan] = useState(() => Math.ceil(estado.falta / 1000));
  useEffect(() => {
    const id = setInterval(() => {
      sonar("tic");
      setQuedan((q) => Math.max(1, q - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="escenario" style={{ "--color": colorDe(juego) } as React.CSSProperties}>
      <div className="lamina color">
        <Dibujo slug={juego.slug} />
        <div>
          <p>{t(`Ronda ${estado.ronda} de ${estado.rondas}`, `Round ${estado.ronda} of ${estado.rondas}`)}</p>
          <h1>{t(juego.nombre)}</h1>
        </div>
        <div className="pie">
          <p>{t(juego.accion)}</p>
          <span className="grande" aria-live="assertive">{quedan}</span>
        </div>
      </div>
    </div>
  );
}

function Posiciones({ estado, yo, pantalla, otra }: { estado: EstadoSala; yo: string | null; pantalla: boolean; otra?: () => void }) {
  const juego = estado.juego ? juegoDe(estado.juego) : undefined;
  const orden = [...estado.jugadores].sort((a, b) => b.puntos - a.puntos);
  const maximo = Math.max(1, orden[0]?.puntos ?? 1);
  const faltan = estado.jugadores.filter((j) => j.conectado && !j.termino).length;
  const final = estado.fase === "final";
  const gana = orden.filter((j) => j.puntos === orden[0]?.puntos);
  useEffect(() => {
    if (final) sonar("record");
  }, [final]);

  return (
    <div className="vista">
      <p className="nota">{juego && !final && `${t(juego.nombre)} · ${t(`ronda ${estado.ronda} de ${estado.rondas}`, `round ${estado.ronda} of ${estado.rondas}`)}`}</p>
      <h1>
        {final
          ? gana.length === 1 ? t(`Ganó ${gana[0].nombre}`, `${gana[0].nombre} won`) : t("Empate", "Tie")
          : estado.fase === "jugando"
            ? t(faltan === 1 ? "Falta una persona" : `Faltan ${faltan} personas`, `Waiting for ${faltan}`)
            : t("Posiciones", "Standings")}
      </h1>
      <ol className="posiciones">
        {orden.map((j) => (
          <li key={j.id} className={j.id === yo ? "yo" : ""} style={{ opacity: j.conectado ? 1 : 0.45 }}>
            <i style={{ width: `${(100 * j.puntos) / maximo}%` }} />
            <strong>{j.nombre}</strong>
            <span>
              {juego && !final && (j.valor !== null ? marca(juego, j.valor) : estado.fase === "posiciones" ? t("sin marca", "no mark") : j.termino ? t("Listo", "Done") : "")}
            </span>
            <b className="cifra">{j.puntos}</b>
          </li>
        ))}
      </ol>
      {final && !pantalla && (
        <div className="acciones">
          {otra ? <button className="boton" disabled={orden.length < 2} onClick={otra}>{t("Jugar otra", "Play again")}</button> : <p className="nota">{t("Quien abrió la sala puede empezar otra.", "Whoever opened the room can start another.")}</p>}
        </div>
      )}
    </div>
  );
}
