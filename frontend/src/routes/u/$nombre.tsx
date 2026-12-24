import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { mensajeDe, pedir } from "@/motor/api";
import { colorDe, juegoDe } from "@/motor/catalogo";
import { fechaLarga, t } from "@/motor/idioma";
import { marca, puntos } from "@/motor/puntaje";

export const Route = createFileRoute("/u/$nombre")({ component: PerfilPublico });

interface Perfil {
  username: string;
  desde: string;
  rondas: number;
  siguiendo: boolean;
  propio: boolean;
  juegos: { juego: string; mejor: number; partidas: number }[];
}

function PerfilPublico() {
  const { nombre } = Route.useParams();
  const { user } = useAuth();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [error, setError] = useState("");
  const ruta = encodeURIComponent(nombre);

  useEffect(() => {
    setPerfil(null);
    setError("");
    pedir<Perfil>(`/perfiles/${ruta}`).then(setPerfil, (e) => setError(mensajeDe(e)));
  }, [ruta, user]);

  async function seguir() {
    try {
      await pedir(`/seguidos/${ruta}`, perfil!.siguiendo ? "DELETE" : "PUT");
      setPerfil({ ...perfil!, siguiendo: !perfil!.siguiendo });
    } catch (e) {
      setError(mensajeDe(e));
    }
  }

  if (!perfil)
    return (
      <section className="vista">
        <h1>{nombre}</h1>
        <p className="nota" style={{ marginTop: 14 }}>{error || t("Un momento", "One moment")}</p>
      </section>
    );
  return (
    <section className="vista">
      <h1>{perfil.username}</h1>
      <p className="nota">{t(`Juega desde el ${fechaLarga(perfil.desde)}. Rondas completas o en curso: ${perfil.rondas}.`, `Playing since ${fechaLarga(perfil.desde)}. Rounds played: ${perfil.rondas}.`)}</p>
      {user && !perfil.propio && <button className="boton sec" style={{ marginTop: 18 }} onClick={seguir}>{perfil.siguiendo ? t("Dejar de seguir", "Unfollow") : t("Seguir", "Follow")}</button>}
      {error && <p className="aviso mal" role="alert">{error}</p>}
      <ul className="marcas">
        {perfil.juegos.flatMap(({ juego, mejor, partidas }) => {
          const j = juegoDe(juego);
          if (!j) return [];
          return (
            <li key={juego} style={{ "--color": colorDe(j) } as React.CSSProperties}>
              <Link to="/juegos/$slug" params={{ slug: juego }}>{t(j.nombre)}</Link>
              <div className="barra"><i style={{ width: `${puntos(j, mejor)}%` }} /></div>
              <strong>{marca(j, mejor)}</strong>
              <span className="nota">{t(`${partidas} partidas`, `${partidas} games`)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
