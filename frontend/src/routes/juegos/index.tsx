import { createFileRoute } from "@tanstack/react-router";
import { TarjetaJuego } from "@/componentes/TarjetaJuego";
import { FAMILIAS } from "@/motor/catalogo";
import { useJuegos } from "@/motor/config";
import { t } from "@/motor/idioma";
import type { Familia } from "@/motor/tipos";

export const Route = createFileRoute("/juegos/")({ component: Catalogo });

function Catalogo() {
  const juegos = useJuegos();
  return (
    <section className="vista">
      <h1>{t("Elige un juego", "Pick a game")}</h1>
      {(Object.keys(FAMILIAS) as Familia[]).map((familia) => {
        const suyos = juegos.filter((j) => j.familia === familia);
        if (!suyos.length) return null;
        return (
          <section key={familia} id={familia} className="familia">
            <h2>{t(FAMILIAS[familia].nombre)}</h2>
            <div className="tarjetas">{suyos.map((j) => <TarjetaJuego key={j.slug} juego={j} />)}</div>
          </section>
        );
      })}
    </section>
  );
}
