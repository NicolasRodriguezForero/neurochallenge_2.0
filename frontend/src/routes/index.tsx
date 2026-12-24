import { createFileRoute, Link } from "@tanstack/react-router";
import { colorDe, fechaDe, juegoDe, retoDeLaSemana, rondaDe, VARIANTES } from "@/motor/catalogo";
import { useConfig } from "@/motor/config";
import { Dibujo } from "@/motor/Dibujo";
import { t } from "@/motor/idioma";
import { Partida } from "@/motor/Partida";
import { marca } from "@/motor/puntaje";
import { racha, rondasCompletas, totalDeRonda } from "@/progreso/estadisticas";
import { deRonda, usePartidas } from "@/progreso/partidas";

export const Route = createFileRoute("/")({ component: Portada });

/* La portada abre cada día con un estímulo distinto. Todos se entienden al primer toque. */
const PORTADAS = ["reaccion", "justo-a-tiempo", "el-distinto", "punteria", "orbita", "falsa-alarma", "orden"];

function Portada() {
  const hoy = fechaDe();
  const lista = usePartidas();
  const { apagados } = useConfig();
  const dias = rondasCompletas(lista);
  const { dias: seguidos, graciaUsada } = racha(dias, hoy);
  const jugados = deRonda(lista, hoy);
  const completa = dias.has(hoy);
  const ronda = rondaDe(hoy);
  const numero = Math.floor(Date.parse(hoy) / 86_400_000);
  // Quien llega por primera vez siempre ve Reacción
  const portada = juegoDe(lista.length ? PORTADAS[numero % PORTADAS.length] : "reaccion")!;
  const semana = retoDeLaSemana(hoy);

  return (
    <>
      <Partida key={portada.slug} juego={portada} portada />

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
          <Link to="/ronda" className="boton">
            {completa ? t("Ver mi huella", "See my fingerprint") : jugados.length ? t("Seguir la ronda", "Continue the round") : t("Jugar la ronda", "Play the round")}
          </Link>
        </div>
        <ul className="pasos">
          {ronda.map((j) => {
            const hecho = jugados.find((p) => p.juego === j.slug);
            return (
              <li key={j.slug} style={{ "--color": colorDe(j) } as React.CSSProperties}>
                <span className="mini"><Dibujo slug={j.slug} /></span>
                <strong>{t(j.nombre)}</strong>
                <em>{hecho ? marca(j, hecho.valor) : t(j.unidad)}</em>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="modos">
        {!apagados.includes("rafaga") && (
          <Link to="/rafaga" className="modo modo-rafaga">
            <span className="franjas" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            <div>
              <h2>{t("Ráfaga", "Rush")}</h2>
              <p>{t("Microjuegos de cinco segundos, cada vez más rápido.", "Five-second micro games, faster every time.")}</p>
            </div>
          </Link>
        )}
        {!apagados.includes("semana") && (
          <Link to="/semana" className="modo" style={{ "--color": colorDe(semana.juego), background: "var(--color)", color: "var(--oscuro)" } as React.CSSProperties}>
            <Dibujo slug={semana.juego.slug} />
            <div>
              <h2>{t(semana.juego.nombre)} {t(VARIANTES[semana.variante].nombre)}</h2>
              <p>{t("El reto de la semana. Cambia cada lunes.", "This week's challenge. It changes every Monday.")}</p>
            </div>
          </Link>
        )}
        {!apagados.includes("sala") && (
          <Link to="/sala" className="modo modo-sala">
            <div>
              <h2>{t("Hasta ocho personas, un código", "Up to eight people, one code")}</h2>
              <p>{t("Cada quien en su teléfono. Las posiciones, en la pantalla grande.", "Everyone on their own phone. Standings on the big screen.")}</p>
            </div>
          </Link>
        )}
      </section>
    </>
  );
}
