import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Ranking } from "@/componentes/Ranking";
import { fechaDe, juegoDe } from "@/motor/catalogo";
import { useJuegos } from "@/motor/config";
import { t } from "@/motor/idioma";
import { marca } from "@/motor/puntaje";

export const Route = createFileRoute("/ranking")({ component: Pagina });

function Pagina() {
  const [cual, setCual] = useState("diaria");
  const juegos = useJuegos();
  const juego = juegoDe(cual);
  return (
    <section className="vista estrecha">
      <h1>{t("Ranking", "Ranking")}</h1>
      <p className="nota" style={{ marginBottom: 20 }}>{t("Las mejores marcas de quienes tienen cuenta. Dedo y ratón van en tablas separadas porque no se juega igual de rápido.", "The best marks from people with an account. Touch and mouse have separate tables because the speed isn't the same.")}</p>
      <label className="campo">
        <span>{t("Qué comparar", "What to compare")}</span>
        <select value={cual} onChange={(e) => setCual(e.target.value)}>
          <option value="diaria">{t("Ronda de hoy", "Today's round")}</option>
          <option value="rafaga">{t("Ráfaga", "Rush")}</option>
          {juegos.map((j) => <option key={j.slug} value={j.slug}>{t(j.nombre)}</option>)}
        </select>
      </label>
      <Ranking
        ruta={cual === "diaria" ? `/rankings/diaria?fecha=${fechaDe()}` : `/rankings/juego/${cual}`}
        formato={(v) => (juego ? marca(juego, v) : cual === "diaria" ? `${v} / 100` : String(v))}
      />
    </section>
  );
}
