import { createFileRoute } from "@tanstack/react-router";
import { t } from "@/motor/idioma";

export const Route = createFileRoute("/privacidad")({ component: Privacidad });

/* Describe lo que el código hace hoy. Si cambia lo que se guarda, cambia esta página. */
function Privacidad() {
  const puntos = [
    t("Los desafíos son para divertirse. No son una prueba médica ni un diagnóstico.", "The challenges are for fun. They are not a medical test or a diagnosis."),
    t("Sin cuenta, tus partidas se guardan en este navegador. Al servidor llega el resultado, sin tu nombre.", "Without an account, your games are kept in this browser. The server gets the result, without your name."),
    t("Con cuenta guardamos tu nombre de jugador, tu correo, tu contraseña cifrada y tus partidas.", "With an account we store your player name, your email, your hashed password and your games."),
    t("Quien administra el sitio ve tu nombre de jugador, cuándo creaste la cuenta y cuánto juegas, no tu correo. Puede suspender o borrar una cuenta.", "Whoever runs the site sees your player name, when you created the account and how much you play, not your email. They can suspend or delete an account."),
    t("Tu nombre de jugador aparece en los rankings. Tu perfil es privado hasta que lo hagas público.", "Your player name appears in rankings. Your profile is private until you make it public."),
    t("Usamos una sola cookie, para mantener tu sesión. No hay publicidad ni rastreadores.", "We use a single cookie, to keep you logged in. No ads, no trackers."),
    t("Contamos cuántas personas juegan por primera vez y cuántas vuelven, sin saber quiénes son.", "We count how many people play for the first time and how many come back, without knowing who they are."),
    t("Si compartes un reto, quien tenga el enlace ve el nombre que escribiste y tu marca.", "If you share a challenge, anyone with the link sees the name you typed and your mark."),
    t("Puedes borrar tu cuenta y tus partidas desde la página de tu cuenta.", "You can delete your account and your games from your account page."),
    t("Las copias de seguridad de la base se borran solas a los 60 días como máximo, también lo que ya hayas borrado.", "Database backups are deleted automatically within 60 days, including anything you have already deleted."),
  ];
  return (
    <section className="vista estrecha">
      <h1>{t("Privacidad", "Privacy")}</h1>
      <ul className="lista">{puntos.map((p) => <li key={p}>{p}</li>)}</ul>
    </section>
  );
}
