import { createFileRoute } from "@tanstack/react-router";
import { Ranking } from "@/componentes/Ranking";
import { t } from "@/motor/idioma";
import { Rafaga } from "@/modos/rafaga/Rafaga";

export const Route = createFileRoute("/rafaga")({ component: Pagina });

function Pagina() {
  return (
    <>
      <Rafaga />
      <section className="vista estrecha">
        <h2>{t("Ráfagas más largas", "Longest rushes")}</h2>
        <Ranking ruta="/rankings/juego/rafaga" formato={String} />
      </section>
    </>
  );
}
