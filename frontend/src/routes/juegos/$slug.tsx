import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Ranking } from "@/componentes/Ranking";
import { juegoDe } from "@/motor/catalogo";
import { useJuegos } from "@/motor/config";
import { t } from "@/motor/idioma";
import { Partida } from "@/motor/Partida";
import { marca } from "@/motor/puntaje";

export const Route = createFileRoute("/juegos/$slug")({
  loader: ({ params }) => {
    if (!juegoDe(params.slug)) throw notFound();
  },
  component: Juego,
});

function Juego() {
  const { slug } = Route.useParams();
  const juego = juegoDe(slug)!;
  const encendido = useJuegos().includes(juego);
  if (!encendido)
    return (
      <section className="vista">
        <h1>{t(`${juego.nombre.es} está en pausa`, `${juego.nombre.en} is on pause`)}</h1>
        <p className="nota" style={{ margin: "14px 0 24px" }}>{t("Lo estamos ajustando.", "We're adjusting it.")}</p>
        <Link to="/juegos" className="boton">{t("Ver los demás", "See the others")}</Link>
      </section>
    );
  return (
    <>
      <Partida key={slug} juego={juego} />
      <section className="vista bajo-juego">
        <div>
          <h1 className="nombre-juego">{t(juego.nombre)}</h1>
          <p className="nota">{t(juego.accion)}</p>
          <Link to="/juegos" className="boton sec" style={{ marginTop: 20 }}>{t("Ver todos los juegos", "See all games")}</Link>
        </div>
        <div>
          <h2>{t("Mejores marcas", "Best marks")}</h2>
          <Ranking ruta={`/rankings/juego/${slug}`} formato={(v) => marca(juego, v)} />
        </div>
      </section>
    </>
  );
}
