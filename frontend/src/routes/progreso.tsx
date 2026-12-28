import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { ajustar, useAjustes } from "@/motor/ajustes";
import { FAMILIAS, fechaDe, JUEGOS, sumarDias } from "@/motor/catalogo";
import { t } from "@/motor/idioma";
import { esMejor, marca, mediana, mejorDe } from "@/motor/puntaje";
import { Regla } from "@/motor/Regla";
import type { Definicion, Familia } from "@/motor/tipos";
import { avanceDe, experiencia, nivelDe, racha, resumir, rondasCompletas } from "@/progreso/estadisticas";
import { LOGROS, TEMAS } from "@/progreso/logros";
import { deJuego, usePartidas, type Partida } from "@/progreso/partidas";

export const Route = createFileRoute("/progreso")({ component: Progreso });

const TRAMO = 5;

function Progreso() {
  const lista = usePartidas();
  const { user } = useAuth();
  const { tema } = useAjustes();
  const hoy = fechaDe();
  const { resumen, xp, dias } = useMemo(
    () => ({ resumen: resumir(lista), xp: experiencia(lista), dias: rondasCompletas(lista) }),
    [lista]
  );
  const jugados = JUEGOS.filter((j) => deJuego(lista, j.slug).length > 0);
  const [slug, setSlug] = useState<string | null>(null);

  if (!lista.length)
    return (
      <section className="vista">
        <h1>{t("Tu progreso", "Your progress")}</h1>
        <p className="nota" style={{ margin: "14px 0 24px" }}>{t("Aparece con tu primera partida. No necesitas cuenta.", "It starts with your first game. No account needed.")}</p>
        <Link to="/juegos" className="boton">{t("Elegir un juego", "Pick a game")}</Link>
      </section>
    );

  const familias = Object.keys(FAMILIAS) as Familia[];
  // Lo que sigue: la familia más atrasada
  const atrasada = familias.reduce((a, b) => (xp[b] < xp[a] ? b : a));
  // Puede no haber ninguno: Ráfaga y el reto de la semana no cuentan como juego suelto
  const juego = jugados.find((j) => j.slug === slug) ?? jugados.at(0);
  const conseguidos = LOGROS.filter((l) => l.cumple(resumen));
  const claves = new Set(conseguidos.map((l) => l.clave));

  return (
    <section className="vista progreso">
      <h1>{t("Tu progreso", "Your progress")}</h1>
      {!user && (
        <p className="aviso">
          {t("Se guarda solo en este navegador.", "Saved only in this browser.")} <Link to="/cuenta" className="enlace">{t("Crea una cuenta", "Create an account")}</Link> {t("para no perderlo.", "so you don't lose it.")}
        </p>
      )}

      <div className="niveles">
        {familias.map((f) => (
          <div key={f} style={{ "--color": FAMILIAS[f].color } as React.CSSProperties}>
            <small className="nota">{t("Nivel", "Level")}</small>
            <span className="cifra">{nivelDe(xp[f])}</span>
            <strong>{t(FAMILIAS[f].nombre)}</strong>
            <div className="barra"><i style={{ width: `${avanceDe(xp[f]) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="nota">
        {t(`Lo que menos has jugado es ${FAMILIAS[atrasada].nombre.es.toLowerCase()}.`, `What you've played least is ${FAMILIAS[atrasada].nombre.en.toLowerCase()}.`)}
      </p>

      <div className="dos">
        <div>
          <h2>{t("Rondas", "Rounds")}</h2>
          <p className="nota">{t(`Racha: ${racha(dias, hoy).dias}. La más larga: ${resumen.racha}.`, `Streak: ${racha(dias, hoy).dias}. Longest: ${resumen.racha}.`)}</p>
          <div className="dias" role="img" aria-label={t(`${dias.size} rondas completas`, `${dias.size} rounds finished`)}>
            {Array.from({ length: 28 }, (_, i) => sumarDias(hoy, i - 27)).map((d) => <i key={d} className={dias.has(d) ? "si" : ""} title={d} />)}
          </div>
        </div>
        {juego ? (
          <PorJuego juego={juego} jugados={jugados} lista={lista} elegir={setSlug} />
        ) : (
          <div>
            <h2>{t("Por juego", "By game")}</h2>
            <p className="nota">{t("Practica un juego del catálogo y aquí verás cómo mejoras.", "Practice a game from the catalog and you'll see how you improve here.")}</p>
            <Link to="/juegos" className="boton sec" style={{ marginTop: 18 }}>{t("Elegir un juego", "Pick a game")}</Link>
          </div>
        )}
      </div>

      <h2>{t("Logros", "Achievements")} <span className="nota">{conseguidos.length} / {LOGROS.length}</span></h2>
      <ul className="logros">
        {LOGROS.map((l) => {
          const tiene = claves.has(l.clave);
          return (
            <li key={l.clave} className={tiene ? "si" : ""}>
              <strong>{l.secreto && !tiene ? t("Secreto", "Secret") : t(l.nombre)}</strong>
              <span>{l.secreto && !tiene ? t("Lo sabrás cuando pase.", "You'll know when it happens.") : t(l.como)}</span>
            </li>
          );
        })}
      </ul>

      <h2>{t("Temas", "Themes")}</h2>
      <div className="temas">
        {TEMAS.map((m) => {
          const abierto = !m.logro || claves.has(m.logro);
          return (
            <button key={m.clave} data-tema={m.clave} disabled={!abierto} aria-pressed={tema === m.clave} onClick={() => ajustar({ tema: m.clave })}>
              <span className="muestra">{familias.map((f) => <i key={f} style={{ background: FAMILIAS[f].color }} />)}</span>
              <strong>{t(m.nombre)}</strong>
              <small>{abierto ? (tema === m.clave ? t("En uso", "In use") : t("Usar", "Use")) : t(LOGROS.find((l) => l.clave === m.logro)!.como)}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

interface PropsPorJuego {
  juego: Definicion;
  jugados: Definicion[];
  lista: Partida[];
  elegir: (slug: string) => void;
}

function PorJuego({ juego, jugados, lista, elegir }: PropsPorJuego) {
  const valores = deJuego(lista, juego.slug).map((p) => p.valor);
  const [antes, ahora] = [valores.slice(-TRAMO * 2, -TRAMO), valores.slice(-TRAMO)];
  return (
    <div style={{ "--color": FAMILIAS[juego.familia].color } as React.CSSProperties}>
      <h2>{t("Por juego", "By game")}</h2>
      <label className="campo">
        <span className="solo-lectores">{t("Juego", "Game")}</span>
        <select value={juego.slug} onChange={(e) => elegir(e.target.value)}>
          {jugados.map((j) => <option key={j.slug} value={j.slug}>{t(j.nombre)}</option>)}
        </select>
      </label>
      <Regla key={juego.slug} juego={juego} valores={valores.slice(-20)} />
      <p>
        {t("Mejor", "Best")}: <strong>{marca(juego, mejorDe(juego, valores))}</strong>. {t("Lo que haces casi siempre", "Your usual")}: <strong>{marca(juego, mediana(valores.slice(-20)))}</strong>.{" "}
        {antes.length === TRAMO &&
          (esMejor(juego, mediana(ahora), mediana(antes))
            ? t("Vas mejorando frente a tus 5 anteriores.", "You're improving on your previous 5.")
            : t("Parecido a tus 5 anteriores.", "About the same as your previous 5."))}
      </p>
    </div>
  );
}
