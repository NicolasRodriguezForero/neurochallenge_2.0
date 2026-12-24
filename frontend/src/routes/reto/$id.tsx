import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { mensajeDe, pedir } from "@/motor/api";
import { juegoDe } from "@/motor/catalogo";
import { t } from "@/motor/idioma";
import { Partida, type Reto } from "@/motor/Partida";

export const Route = createFileRoute("/reto/$id")({ component: PaginaReto });

function PaginaReto() {
  const { id } = Route.useParams();
  const [reto, setReto] = useState<Reto | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    pedir<Reto>(`/retos/${encodeURIComponent(id)}`).then(setReto, (e) => setError(mensajeDe(e)));
  }, [id]);

  if (error)
    return (
      <section className="vista">
        <h1>{t("Reto no disponible", "Challenge unavailable")}</h1>
        <p className="nota" style={{ margin: "14px 0 24px" }}>{error}</p>
        <Link to="/juegos" className="boton">{t("Elegir un juego", "Pick a game")}</Link>
      </section>
    );
  if (!reto) return <p className="vista nota">{t("Abriendo el reto", "Opening the challenge")}</p>;
  return (
    <>
      <Partida key={id} juego={juegoDe(reto.juego)!} modo="reto" reto={reto} />
      <p className="nota" style={{ padding: "20px 0 60px" }}>
        {t(`Juegas la misma partida que ${reto.nombre}`, `You're playing the same game as ${reto.nombre}`)}
        {reto.recorrido ? t(". La línea punteada es su recorrido.", ". The dashed marker is their run.") : "."}
      </p>
    </>
  );
}
