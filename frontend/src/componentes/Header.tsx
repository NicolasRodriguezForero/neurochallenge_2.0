import { Link } from "@tanstack/react-router";
import { ChartLine, Grid2x2, House, Trophy, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { t } from "@/motor/idioma";
import { Logo } from "./Logo";

const ENLACES = [
  { to: "/", es: "Inicio", en: "Home", Icono: House, exacta: true },
  { to: "/juegos", es: "Juegos", en: "Games", Icono: Grid2x2 },
  { to: "/rafaga", es: "Ráfaga", en: "Rush", Icono: Zap },
  { to: "/sala", es: "En grupo", en: "Group", Icono: Users },
  { to: "/progreso", es: "Progreso", en: "Progress", Icono: ChartLine },
] as const;

export function Header() {
  const { user } = useAuth();
  const [bajado, setBajado] = useState(false);

  useEffect(() => {
    const mirar = () => setBajado(window.scrollY > 24);
    mirar();
    window.addEventListener("scroll", mirar, { passive: true });
    return () => window.removeEventListener("scroll", mirar);
  }, []);

  return (
    <header className={`cabecera ${bajado ? "bajado" : ""}`}>
      <div className="marco">
        <Link to="/" className="logo"><Logo />NeuroChallenge</Link>
        <nav aria-label={t("Principal", "Main")}>
          {ENLACES.map(({ to, es, en, Icono, ...resto }) => (
            <Link key={to} to={to} activeOptions={{ exact: "exacta" in resto }}>
              <Icono size={20} aria-hidden="true" />
              <span>{t(es, en)}</span>
            </Link>
          ))}
        </nav>
        {/* Fuera de la navegación: en el teléfono esa baja y el ranking se queda arriba */}
        <Link to="/ranking" className="al-ranking"><Trophy size={18} aria-hidden="true" />Ranking</Link>
        <Link to="/cuenta" className="cuenta">{user ? user.username : t("Entrar", "Log in")}</Link>
      </div>
    </header>
  );
}
