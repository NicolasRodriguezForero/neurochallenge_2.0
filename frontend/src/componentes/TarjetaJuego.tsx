import { useNavigate } from "@tanstack/react-router";
import { colorDe, precargar } from "@/motor/catalogo";
import { Dibujo } from "@/motor/Dibujo";
import { t } from "@/motor/idioma";
import { inundar } from "@/motor/inundar";
import { marca, mejorDe } from "@/motor/puntaje";
import type { Definicion } from "@/motor/tipos";
import { deJuego, usePartidas } from "@/progreso/partidas";

export function TarjetaJuego({ juego }: { juego: Definicion }) {
  const navegar = useNavigate();
  const valores = deJuego(usePartidas(), juego.slug).map((p) => p.valor);
  const color = colorDe(juego);
  return (
    <a
      className="tarjeta"
      href={`/juegos/${juego.slug}`}
      style={{ "--color": color } as React.CSSProperties}
      onPointerEnter={() => void precargar(juego.slug)}
      onClick={(e) => {
        // Abrir en otra pestaña sigue funcionando como en cualquier enlace
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        inundar(e, color, () => navegar({ to: "/juegos/$slug", params: { slug: juego.slug } }));
      }}
    >
      <Dibujo slug={juego.slug} />
      <div>
        <h3>{t(juego.nombre)}</h3>
        <p>{valores.length ? `${t("Tu mejor", "Your best")}: ${marca(juego, mejorDe(juego, valores))}` : t(juego.accion)}</p>
      </div>
    </a>
  );
}
