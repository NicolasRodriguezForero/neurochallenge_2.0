import { useState } from "react";
import { login } from "@/hooks/useAuth";
import { mensajeDe, pedir } from "@/motor/api";
import { t } from "@/motor/idioma";

/** Entrar con correo y contraseña, o pedir el enlace para cambiarla. */
const Entrar = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [olvido, setOlvido] = useState(false);
  const [aviso, setAviso] = useState<{ texto: string; bien?: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setAviso(null);
    try {
      if (olvido) {
        await pedir("/users/recuperar", "POST", { email });
        setAviso({ bien: true, texto: t("Si hay una cuenta con ese correo, te enviamos un enlace. Vence en una hora.", "If there's an account with that email, we sent a link. It expires in one hour.") });
      } else await login({ email, password });
    } catch (error) {
      setAviso({ texto: mensajeDe(error) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label className="campo">
        <span>{t("Correo", "Email")}</span>
        <input type="email" autoComplete="email" required maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {!olvido && (
        <label className="campo">
          <span>{t("Contraseña", "Password")}</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
      )}
      {aviso && <p className={`aviso ${aviso.bien ? "bien" : "mal"}`} role="alert">{aviso.texto}</p>}
      <div className="acciones">
        <button className="boton" disabled={enviando}>{olvido ? t("Enviar enlace", "Send link") : t("Entrar", "Log in")}</button>
        <button type="button" className="boton liso" onClick={() => { setOlvido(!olvido); setAviso(null); }}>
          {olvido ? t("Volver", "Back") : t("Olvidé mi contraseña", "Forgot my password")}
        </button>
      </div>
    </form>
  );
};

export default Entrar;
