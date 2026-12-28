import { createFileRoute } from "@tanstack/react-router";
import { TarjetaJuego } from "@/componentes/TarjetaJuego";
import { FAMILIAS } from "@/motor/catalogo";
import { useJuegos } from "@/motor/config";
import { t } from "@/motor/idioma";
import type { Familia } from "@/motor/tipos";
import { usePartidas } from "@/progreso/partidas";

export const Route = createFileRoute("/juegos/")({ component: Catalogo });

/* Se entienden al primer intento */
const FACILES = ["reaccion", "secuencia", "punteria", "calculo"];
/** Con estas partidas ya no hace falta la sección para empezar. */
const NOVATO = 5;

function Catalogo() {
  const juegos = useJuegos();
  const nuevo = usePartidas().length < NOVATO;
  const faciles = juegos.filter((j) => FACILES.includes(j.slug));
  return (
    <section className="vista">
      <h1>{t("Elige un juego", "Pick a game")}</h1>
      <p className="nota" style={{ marginTop: 12 }}>{t("Antes de cada juego ves cómo se juega. Nada empieza hasta que toques Empezar.", "Before each game you see how to play. Nothing starts until you tap Start.")}</p>
      {nuevo && faciles.length > 0 && (
        <section className="familia">
          <h2>{t("Para empezar", "Good first games")}</h2>
          <p className="nota">{t("Los más fáciles de entender.", "The easiest to understand.")}</p>
          <div className="tarjetas">{faciles.map((j) => <TarjetaJuego key={j.slug} juego={j} />)}</div>
        </section>
      )}
      {(Object.keys(FAMILIAS) as Familia[]).map((familia) => {
        const suyos = juegos.filter((j) => j.familia === familia);
        if (!suyos.length) return null;
        return (
          <section key={familia} id={familia} className="familia">
            <h2>{t(FAMILIAS[familia].nombre)}</h2>
            <p className="nota">{t(FAMILIAS[familia].lema)}</p>
            <div className="tarjetas">{suyos.map((j) => <TarjetaJuego key={j.slug} juego={j} />)}</div>
          </section>
        );
      })}
    </section>
  );
}
