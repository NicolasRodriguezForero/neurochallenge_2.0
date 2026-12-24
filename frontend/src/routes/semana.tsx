import { createFileRoute } from "@tanstack/react-router";
import { Ranking } from "@/componentes/Ranking";
import { fechaDe, lunesDe, retoDeLaSemana, sumarDias, VARIANTES } from "@/motor/catalogo";
import { fechaLarga, t } from "@/motor/idioma";
import { Partida } from "@/motor/Partida";
import { marca } from "@/motor/puntaje";

export const Route = createFileRoute("/semana")({ component: Semana });

function Semana() {
  const hoy = fechaDe();
  const { juego, variante } = retoDeLaSemana(hoy);
  const domingo = sumarDias(lunesDe(hoy), 6);
  return (
    <>
      <Partida key={juego.slug + variante} juego={juego} modo="semana" fecha={hoy} variante={variante} />
      <section className="vista bajo-juego">
        <div>
          <h1 className="nombre-juego">{t(juego.nombre)} {t(VARIANTES[variante].nombre)}</h1>
          <p className="nota">{t(`Hasta el ${fechaLarga(domingo)}. Intenta las veces que quieras: cuenta la mejor.`, `Until ${fechaLarga(domingo)}. Try as often as you like: your best counts.`)}</p>
        </div>
        <div>
          <h2>{t("Ranking de la semana", "This week's ranking")}</h2>
          <Ranking ruta={`/rankings/semana?fecha=${hoy}`} formato={(v) => marca(juego, v)} />
        </div>
      </section>
    </>
  );
}
