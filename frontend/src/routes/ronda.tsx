import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Ranking } from "@/componentes/Ranking";
import { fechaDe, rondaDe } from "@/motor/catalogo";
import { t } from "@/motor/idioma";
import { Partida } from "@/motor/Partida";
import { Huella } from "@/progreso/Huella";
import { deRonda, usePartidas } from "@/progreso/partidas";

export const Route = createFileRoute("/ronda")({ component: Ronda });

function Ronda() {
  // La fecha no cambia a mitad de camino si se juega a medianoche
  const [fecha] = useState(fechaDe);
  const lista = usePartidas();
  const hechos = new Set(deRonda(lista, fecha).map((p) => p.juego));
  const ronda = rondaDe(fecha);
  const pendiente = ronda.findIndex((j) => !hechos.has(j.slug));
  const [actual, setActual] = useState(pendiente);

  if (actual === -1 || actual > 2)
    return (
      <section className="vista">
        <h1>{t("Tu huella de hoy", "Your fingerprint today")}</h1>
        <div className="resultado-ronda">
          <Huella fecha={fecha} />
          <div>
            <h2>{t("Ranking del día", "Today's ranking")}</h2>
            <Ranking ruta={`/rankings/diaria?fecha=${fecha}`} formato={(v) => `${v} / 100`} />
            <Link to="/juegos" className="boton sec">{t("Practicar juegos", "Practice games")}</Link>
          </div>
        </div>
      </section>
    );

  const juego = ronda[actual];
  return (
    <>
      <Partida
        key={juego.slug}
        juego={juego}
        modo="diaria"
        fecha={fecha}
        lugar={t(`Juego ${actual + 1} de 3`, `Game ${actual + 1} of 3`)}
        siguiente={
          <button className="boton" autoFocus onClick={() => setActual(actual + 1)}>
            {actual === 2 ? t("Ver mi huella", "See my fingerprint") : t("Siguiente juego", "Next game")}
          </button>
        }
      />
      <ol className="avance" aria-label={t("Avance de la ronda", "Round progress")}>
        {ronda.map((j, i) => (
          <li key={j.slug} aria-current={i === actual ? "step" : undefined} className={hechos.has(j.slug) ? "hecho" : ""}>{t(j.nombre)}</li>
        ))}
      </ol>
    </>
  );
}
