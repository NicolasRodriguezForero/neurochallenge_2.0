import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { Header } from "@/componentes/Header";
import { Pie } from "@/componentes/Pie";
import { t, useIdioma } from "@/motor/idioma";

export const Route = createRootRoute({
  component: Raiz,
  notFoundComponent: () => (
    <section className="vista">
      <h1>{t("Aquí no hay nada", "Nothing here")}</h1>
      <p className="nota" style={{ margin: "14px 0 24px" }}>{t("La página no existe o cambió de lugar.", "The page doesn't exist or has moved.")}</p>
      <Link to="/juegos" className="boton">{t("Ver los juegos", "See the games")}</Link>
    </section>
  ),
  errorComponent: ({ reset }) => (
    <section className="vista">
      <h1>{t("Algo falló", "Something failed")}</h1>
      <p className="nota" style={{ margin: "14px 0 24px" }}>{t("Tu progreso está a salvo.", "Your progress is safe.")}</p>
      <button className="boton" onClick={reset}>{t("Intentar de nuevo", "Try again")}</button>
    </section>
  ),
});

function Raiz() {
  const idioma = useIdioma();
  return (
    // La clave vuelve a pintar todo al cambiar de idioma
    <div key={idioma} className="pagina">
      <Header />
      <main className="marco"><Outlet /></main>
      <Pie />
    </div>
  );
}
