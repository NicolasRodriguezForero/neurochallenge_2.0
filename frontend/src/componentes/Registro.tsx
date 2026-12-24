import { useState } from "react";
import { registrar } from "@/hooks/useAuth";
import { mensajeDe } from "@/motor/api";
import { t } from "@/motor/idioma";

const Registro = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      await registrar({ username, email, password });
    } catch (fallo) {
      setError(mensajeDe(fallo));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label className="campo">
        <span>{t("Nombre de jugador", "Player name")}</span>
        <input autoComplete="username" required minLength={3} maxLength={20} pattern="[\p{L}\p{N}_.\-]{3,20}" value={username} onChange={(e) => setUsername(e.target.value)} />
        <small>{t("De 3 a 20 letras, números, puntos o guiones. Se ve en los rankings.", "3 to 20 letters, numbers, dots or dashes. Shown in rankings.")}</small>
      </label>
      <label className="campo">
        <span>{t("Correo", "Email")}</span>
        <input type="email" autoComplete="email" required maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="campo">
        <span>{t("Contraseña", "Password")}</span>
        <input type={visible ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={(e) => setPassword(e.target.value)} />
        <small>
          {t("Mínimo 8 caracteres.", "At least 8 characters.")}{" "}
          <button type="button" className="enlace" onClick={() => setVisible(!visible)}>{visible ? t("Ocultar", "Hide") : t("Mostrar", "Show")}</button>
        </small>
      </label>
      {error && <p className="aviso mal" role="alert">{error}</p>}
      <button className="boton" disabled={enviando}>{t("Crear cuenta", "Create account")}</button>
    </form>
  );
};

export default Registro;
