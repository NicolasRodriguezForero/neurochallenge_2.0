import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { cambiarContrasena } from "@/hooks/useAuth";
import { mensajeDe } from "@/motor/api";
import { t } from "@/motor/idioma";

export const Route = createFileRoute("/recuperar")({ component: Recuperar });

function Recuperar() {
  const navegar = useNavigate();
  const [token] = useState(() => location.hash.slice(1));
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    try {
      await cambiarContrasena({ token, password });
      await navegar({ to: "/cuenta" });
    } catch (fallo) {
      setError(mensajeDe(fallo));
    }
  }

  return (
    <section className="vista estrecha">
      <h1>{t("Elige una contraseña nueva", "Choose a new password")}</h1>
      {token ? (
        <form className="formulario" onSubmit={enviar}>
          <label className="campo">
            <span>{t("Contraseña nueva", "New password")}</span>
            <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
            <small>{t("Mínimo 8 caracteres. Se cierran las demás sesiones.", "At least 8 characters. Your other sessions will be closed.")}</small>
          </label>
          {error && <p className="aviso mal" role="alert">{error}</p>}
          <button className="boton">{t("Guardar y entrar", "Save and log in")}</button>
        </form>
      ) : (
        <p className="aviso">{t("Abre esta página desde el enlace del correo.", "Open this page from the link in your email.")} <Link to="/cuenta" className="enlace">{t("Pedir uno", "Request one")}</Link></p>
      )}
    </section>
  );
}
