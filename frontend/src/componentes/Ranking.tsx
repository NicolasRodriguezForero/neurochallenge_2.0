import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { mensajeDe, pedir } from "@/motor/api";
import { entradaDeRanking } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { usePartidas } from "@/progreso/partidas";

interface Puesto {
  puesto: number;
  username: string;
  valor: number;
  yo: boolean;
}

interface Props {
  /** Ruta del ranking, sin la entrada: "/rankings/juego/tinta". */
  ruta: string;
  formato: (valor: number) => string;
}

/** Los tiempos con dedo y con ratón van en tablas separadas: no son comparables. */
export function Ranking({ ruta, formato }: Props) {
  const { user } = useAuth();
  const [entrada, setEntrada] = useState(entradaDeRanking);
  const [conocidos, setConocidos] = useState(false);
  const [filas, setFilas] = useState<Puesto[] | null>(null);
  const [error, setError] = useState("");
  // Cambia cuando una partida propia llega a la cuenta: así la tabla se actualiza sola
  const subidas = usePartidas().filter((p) => p.subida).length;

  useEffect(() => {
    let vivo = true;
    setError("");
    const une = ruta.includes("?") ? "&" : "?";
    pedir<Puesto[]>(`${ruta}${une}entrada=${entrada}&conocidos=${conocidos}`).then(
      (f) => vivo && setFilas(f),
      (e) => vivo && setError(mensajeDe(e))
    );
    return () => {
      vivo = false;
    };
  }, [ruta, entrada, conocidos, subidas]);

  return (
    <div className="ranking">
      <div className="acciones filtros">
        <button aria-pressed={entrada === "tactil"} onClick={() => setEntrada("tactil")}>{t("Táctil", "Touch")}</button>
        <button aria-pressed={entrada === "raton"} onClick={() => setEntrada("raton")}>{t("Ratón o teclado", "Mouse or keyboard")}</button>
        {user && <button aria-pressed={conocidos} onClick={() => setConocidos(!conocidos)}>{t("Solo conocidos", "People I follow")}</button>}
      </div>
      {error && <p className="aviso">{error}</p>}
      {filas?.length === 0 && (
        <p className="nota">{user ? t("Nadie ha puesto marca todavía. Puede ser tuya.", "Nobody has set a mark yet. It could be yours.") : t("Nadie ha puesto marca todavía. Para aparecer aquí necesitas una cuenta.", "Nobody has set a mark yet. You need an account to appear here.")}</p>
      )}
      <ol>
        {filas?.map((f) => (
          <li key={f.username} className={f.yo ? "yo" : ""}>
            <span className="cifra">{f.puesto}</span>
            <Link to="/u/$nombre" params={{ nombre: f.username }}>{f.username}</Link>
            <strong className="cifra">{formato(f.valor)}</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}
