import { Link } from "@tanstack/react-router";
import { CalendarDays, ChartLine, Grid2x2, Users, Zap } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import { t } from "@/motor/idioma";

const ENLACES = [
  { to: "/", es: "Hoy", en: "Today", Icono: CalendarDays, exacta: true },
  { to: "/juegos", es: "Juegos", en: "Games", Icono: Grid2x2 },
  { to: "/rafaga", es: "Ráfaga", en: "Rush", Icono: Zap },
  { to: "/sala", es: "Salas", en: "Rooms", Icono: Users },
  { to: "/progreso", es: "Progreso", en: "Progress", Icono: ChartLine },
] as const;

export function Header() {
  const { user } = useAuth();
  return (
    <header className="cabecera marco">
      <Link to="/" className="logo"><i />NeuroChallenge</Link>
      <nav aria-label={t("Principal", "Main")}>
        {ENLACES.map(({ to, es, en, Icono, ...resto }) => (
          <Link key={to} to={to} activeOptions={{ exact: "exacta" in resto }}>
            <Icono size={20} aria-hidden="true" />
            <span>{t(es, en)}</span>
          </Link>
        ))}
      </nav>
      <Link to="/cuenta" className="boton sec cuenta">{user ? user.username : t("Entrar", "Log in")}</Link>
    </header>
  );
}
