import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { mensajeDe, pedir } from "@/motor/api";
import { useConfig } from "@/motor/config";
import { t } from "@/motor/idioma";

export const Route = createFileRoute("/sala/")({ component: Salas });

function Salas() {
  const navegar = useNavigate();
  const { apagados } = useConfig();
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [abriendo, setAbriendo] = useState(false);

  async function ir(accion: () => Promise<{ codigo: string }>) {
    setError("");
    setAbriendo(true);
    try {
      const sala = await accion();
      await navegar({ to: "/sala/$codigo", params: { codigo: sala.codigo }, search: {} });
    } catch (e) {
      setError(mensajeDe(e));
    } finally {
      setAbriendo(false);
    }
  }

  if (apagados.includes("sala"))
    return <section className="vista"><h1>{t("Las salas están en pausa", "Rooms are on pause")}</h1></section>;

  return (
    <section className="vista">
      <h1>{t("Juega con otras personas", "Play with others")}</h1>
      {error && <p className="aviso mal" role="alert" style={{ marginTop: 20 }}>{error}</p>}
      <div className="abrir-sala">
        <button disabled={abriendo} onClick={() => ir(() => pedir("/salas", "POST", { tipo: "sala" }))}>
          <h2>{t("Abrir una sala", "Open a room")}</h2>
          <p>{t("De 2 a 8 personas, 5 juegos sorpresa. Suma más quien queda arriba en cada ronda.", "2 to 8 people, 5 surprise games. The higher you place, the more you score.")}</p>
        </button>
        <button disabled={abriendo} onClick={() => ir(() => pedir("/salas", "POST", { tipo: "duelo" }))}>
          <h2>{t("Retar a duelo", "Start a duel")}</h2>
          <p>{t("Uno contra uno, al mismo tiempo. Gana quien llegue a 3.", "One on one, at the same time. First to 3 wins.")}</p>
        </button>
      </div>
      <form className="unirse" onSubmit={(e) => { e.preventDefault(); void ir(() => pedir(`/salas/${codigo}`)); }}>
        <label className="campo">
          <span>{t("¿Tienes un código?", "Got a code?")}</span>
          <input required minLength={4} maxLength={4} pattern="[A-Za-z]{4}" autoCapitalize="characters" autoComplete="off" spellCheck={false} value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} />
        </label>
        <button className="boton" disabled={abriendo}>{t("Entrar a la sala", "Join room")}</button>
      </form>
    </section>
  );
}
