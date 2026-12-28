import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Clock, Grid2x2, Trophy, Users, Zap } from "lucide-react";
import { Demostracion } from "@/componentes/Demostracion";
import { colorDe, FAMILIAS, fechaDe, JUEGOS, rondaDe } from "@/motor/catalogo";
import { useConfig } from "@/motor/config";
import { Dibujo } from "@/motor/Dibujo";
import { t } from "@/motor/idioma";
import { marca } from "@/motor/puntaje";
import type { Familia } from "@/motor/tipos";
import { racha, rondasCompletas, totalDeRonda } from "@/progreso/estadisticas";
import { deRonda, usePartidas } from "@/progreso/partidas";

export const Route = createFileRoute("/")({ component: Portada });

/* El dibujo que representa a cada habilidad */
const MUESTRAS: Record<Familia, string> = {
  reflejos: "reaccion",
  memoria: "secuencia",
  atencion: "tinta",
  coordinacion: "punteria",
  estrategia: "balanza",
};

function Portada() {
  const { apagados } = useConfig();
  const caminos = [
    { to: "/ronda", Icono: Clock, color: "reflejos", titulo: t("Tengo dos minutos", "I have two minutes"), texto: t("La ronda de hoy: tres desafíos, los mismos para todo el mundo.", "Today's round: three challenges, the same for everyone.") },
    { to: "/juegos", Icono: Grid2x2, color: "estrategia", titulo: t("Quiero explorar", "I want to explore"), texto: t(`Los ${JUEGOS.length} desafíos, ordenados por habilidad.`, `All ${JUEGOS.length} challenges, sorted by skill.`) },
    { to: "/sala", Icono: Users, color: "memoria", titulo: t("Estoy con más gente", "I'm with other people"), texto: t("Abre una sala para hasta ocho personas. Cada quien juega en su teléfono.", "Open a room for up to eight people. Everyone plays on their own phone.") },
    { to: "/ranking", Icono: Trophy, color: "coordinacion", titulo: t("Quiero competir", "I want to compete"), texto: t("Mira el ranking y las mejores marcas de cada juego.", "See the ranking and the best marks in each game.") },
    { to: "/rafaga", Icono: Zap, color: "atencion", titulo: t("Quiero ir rápido", "I want to go fast"), texto: t("Ráfaga: desafíos de cinco segundos, uno tras otro.", "Rush: five-second challenges, one after another.") },
    { to: "/semana", Icono: CalendarDays, color: "estrategia", titulo: t("Quiero algo distinto", "I want something different"), texto: t("El reto de la semana: un juego conocido con otra regla.", "This week's challenge: a familiar game with a new rule.") },
  ] as const;

  return (
    <>
      <section className="hero">
        <div>
          <h1>{t("Pon a prueba tu mente, un desafío a la vez", "Test your mind, one challenge at a time")}</h1>
          <p>
            {t(
              `NeuroChallenge reúne ${JUEGOS.length} desafíos. Todos funcionan igual: lees una instrucción, juegas y ves tu resultado. Puedes jugar sin crear una cuenta.`,
              `NeuroChallenge brings together ${JUEGOS.length} challenges. They all work the same way: read one instruction, play and see your result. You can play without an account.`
            )}
          </p>
          <div className="acciones">
            <Link to="/juegos/$slug" params={{ slug: "reaccion" }} className="boton ya">{t("Probar este desafío", "Try this challenge")}</Link>
            <a href="#caminos" className="boton sec">{t("Ver qué más hay", "See what else there is")}</a>
          </div>
        </div>
        <Demostracion />
      </section>

      <section className="bloque">
        <h2>{t("Cinco habilidades para explorar", "Five skills to explore")}</h2>
        <div className="mosaico">
          {(Object.keys(FAMILIAS) as Familia[]).map((familia) => (
            <Link key={familia} to="/juegos" hash={familia} style={{ "--color": FAMILIAS[familia].color } as React.CSSProperties}>
              <strong>{t(FAMILIAS[familia].nombre)}</strong>
              <Dibujo slug={MUESTRAS[familia]} />
            </Link>
          ))}
        </div>
      </section>

      <section className="bloque" id="caminos">
        <h2>{t("¿Por dónde quieres empezar?", "Where do you want to start?")}</h2>
        <div className="caminos">
          {caminos.filter(({ to }) => !apagados.includes(to.slice(1))).map(({ to, Icono, color, titulo, texto }) => (
            <Link key={to} to={to} style={{ "--color": `var(--${color})` } as React.CSSProperties}>
              <span className="mini"><Icono size={32} aria-hidden="true" /></span>
              <div>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* La portada compilada no sabe qué día es: la ronda aparece al arrancar */}
      {!import.meta.env.SSR && <RondaDeHoy />}

      <section className="bloque preguntas">
        <h2>{t("Preguntas frecuentes", "Frequently asked questions")}</h2>
        <details open>
          <summary>{t("¿Necesito una cuenta?", "Do I need an account?")}</summary>
          <p>{t("No. Sin cuenta, tu progreso queda en este navegador. Con cuenta lo tienes en cualquier dispositivo y apareces en el ranking.", "No. Without an account, your progress stays in this browser. With one, you have it on any device and you appear in the ranking.")}</p>
        </details>
        <details>
          <summary>{t("¿Qué es la ronda de hoy?", "What is today's round?")}</summary>
          <p>{t("Tres desafíos que cambian cada día. A todo el mundo le tocan los mismos, así se pueden comparar los resultados.", "Three challenges that change every day. Everyone gets the same ones, so results can be compared.")}</p>
        </details>
        <details>
          <summary>{t("¿Qué es Ráfaga?", "What is Rush?")}</summary>
          <p>{t("Desafíos de cinco segundos, uno tras otro y cada vez más rápido. Termina cuando pierdes tres vidas.", "Five-second challenges, one after another and faster every time. It ends when you lose three lives.")}</p>
        </details>
      </section>
    </>
  );
}

function RondaDeHoy() {
  const hoy = fechaDe();
  const lista = usePartidas();
  const dias = rondasCompletas(lista);
  const { dias: seguidos, graciaUsada } = racha(dias, hoy);
  const jugados = deRonda(lista, hoy);
  const completa = dias.has(hoy);
  return (
    <section className="hoy">
      <div>
        <h2>{completa ? t(`Hoy hiciste ${totalDeRonda(lista, hoy)} de 100`, `You scored ${totalDeRonda(lista, hoy)} out of 100 today`) : t("La ronda de hoy", "Today's round")}</h2>
        <p>
          {completa
            ? t("Mañana hay tres juegos nuevos.", "Three new games tomorrow.")
            : t("Tres juegos, los mismos para todo el mundo. Toma unos dos minutos y cada uno se juega una sola vez.", "Three games, the same for everyone. It takes about two minutes and you get one try at each.")}
        </p>
        {seguidos > 0 && (
          <p className="racha">
            <strong className="cifra">{seguidos}</strong>
            <span>
              {t(seguidos === 1 ? "día seguido" : "días seguidos", seguidos === 1 ? "day in a row" : "days in a row")}
              <small>{graciaUsada ? t("Ya usaste el día de gracia de esta semana", "You already used this week's grace day") : t("Tienes un día de gracia esta semana", "You have one grace day this week")}</small>
            </span>
          </p>
        )}
        <Link to="/ronda" className="boton ya">
          {completa ? t("Ver mi huella", "See my fingerprint") : jugados.length ? t("Seguir la ronda", "Continue the round") : t("Jugar la ronda", "Play the round")}
        </Link>
      </div>
      <ul className="pasos">
        {rondaDe(hoy).map((j) => {
          const hecho = jugados.find((p) => p.juego === j.slug);
          return (
            <li key={j.slug} style={{ "--color": colorDe(j) } as React.CSSProperties}>
              <span className="mini"><Dibujo slug={j.slug} /></span>
              <div>
                <strong>{t(j.nombre)}</strong>
                <small>{t(j.accion)}</small>
              </div>
              {hecho && <em>{marca(j, hecho.valor)}</em>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
