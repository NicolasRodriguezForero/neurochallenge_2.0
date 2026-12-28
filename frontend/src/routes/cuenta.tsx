import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Interruptor } from "@/componentes/Interruptor";
import Entrar from "@/componentes/Entrar";
import Registro from "@/componentes/Registro";
import useAuth, { borrarCuenta, cambiarCuenta, logout, type User } from "@/hooks/useAuth";
import { ajustar, useAjustes } from "@/motor/ajustes";
import { ErrorApi, mensajeDe, pedir } from "@/motor/api";
import { useConfig } from "@/motor/config";
import { t } from "@/motor/idioma";
import { sonar } from "@/motor/sonido";

export const Route = createFileRoute("/cuenta")({
  validateSearch: (s: Record<string, unknown>): { error?: string } =>
    typeof s.error === "string" ? { error: s.error } : {},
  component: Cuenta,
});

function Cuenta() {
  const { user, isLoading } = useAuth();
  const { error } = Route.useSearch();
  if (isLoading) return <p className="vista nota">{t("Un momento", "One moment")}</p>;
  return (
    <section className="vista dos">
      {user ? <Perfil user={user} /> : <Acceso error={error} />}
      <Preferencias />
    </section>
  );
}

function Acceso({ error }: { error?: string }) {
  const [nueva, setNueva] = useState(true);
  const { google } = useConfig();
  return (
    <div>
      <h1>{nueva ? t("Crea tu cuenta", "Create your account") : t("Entra a tu cuenta", "Log in")}</h1>
      <p className="nota" style={{ margin: "12px 0 24px" }}>{t("Guarda tu progreso y te pone en los rankings. Lo que ya jugaste aquí se pasa solo.", "It saves your progress and puts you in the rankings. What you already played here comes along.")}</p>
      {error === "suspendida" && <p className="aviso mal" role="alert" style={{ marginBottom: 20 }}>{mensajeDe(new ErrorApi("cuenta_suspendida"))}</p>}
      {error === "google" && <p className="aviso mal" role="alert" style={{ marginBottom: 20 }}>{t("No se pudo entrar con Google. Intenta de nuevo o usa tu correo.", "Couldn't log in with Google. Try again or use your email.")}</p>}
      <div className="acciones filtros" style={{ marginBottom: 20 }}>
        <button aria-pressed={nueva} onClick={() => setNueva(true)}>{t("Cuenta nueva", "New account")}</button>
        <button aria-pressed={!nueva} onClick={() => setNueva(false)}>{t("Ya tengo cuenta", "I have an account")}</button>
      </div>
      {nueva ? <Registro /> : <Entrar />}
      {google && <a className="boton sec" style={{ marginTop: 16 }} href="/api/auth/google/inicio">{t("Continuar con Google", "Continue with Google")}</a>}
    </div>
  );
}

function Perfil({ user }: { user: User }) {
  const [nombre, setNombre] = useState(user.username);
  const [aviso, setAviso] = useState("");
  const [borrar, setBorrar] = useState<string | null>(null);

  const intentar = async (accion: () => Promise<unknown>, bien = "") => {
    try {
      await accion();
      setAviso(bien);
    } catch (e) {
      setAviso(mensajeDe(e));
    }
  };

  return (
    <div>
      <h1>{user.username}</h1>
      <p className="nota">{user.email}</p>
      {user.is_superuser && <Link to="/panel" className="boton sec" style={{ marginTop: 18 }}>{t("Abrir el panel", "Open the panel")}</Link>}
      <form className="formulario" style={{ marginTop: 24 }} onSubmit={(e) => { e.preventDefault(); void intentar(() => cambiarCuenta({ username: nombre }), t("Nombre guardado.", "Name saved.")); }}>
        <label className="campo">
          <span>{t("Nombre de jugador", "Player name")}</span>
          <input required minLength={3} maxLength={20} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </label>
        {nombre !== user.username && <button className="boton">{t("Guardar nombre", "Save name")}</button>}
      </form>
      <Interruptor activo={user.perfil_publico} cambiar={(perfil_publico) => intentar(() => cambiarCuenta({ perfil_publico }))}>
        <strong>{t("Perfil público", "Public profile")}</strong><br />
        <span className="nota">{t("Otras personas pueden ver tus marcas y seguirte.", "Others can see your marks and follow you.")}</span>
      </Interruptor>
      <Seguidos />
      <p className="nota" role="status" style={{ margin: "14px 0" }}>{aviso}</p>
      <div className="acciones">
        <button className="boton sec" onClick={() => intentar(logout)}>{t("Salir", "Log out")}</button>
        {borrar === null && <button className="boton liso" onClick={() => setBorrar("")}>{t("Borrar mi cuenta", "Delete my account")}</button>}
      </div>
      {borrar !== null && (
        <form className="formulario" style={{ marginTop: 20 }} onSubmit={(e) => { e.preventDefault(); void intentar(() => borrarCuenta(borrar)); }}>
          <p className="aviso mal">{t("Se borran tu cuenta y todas tus partidas. No se puede deshacer.", "Your account and all your games are deleted. This can't be undone.")}</p>
          <label className="campo">
            <span>{t(`Escribe ${user.username} para confirmar`, `Type ${user.username} to confirm`)}</span>
            <input value={borrar} onChange={(e) => setBorrar(e.target.value)} />
          </label>
          <div className="acciones">
            <button className="boton peligro" disabled={borrar !== user.username}>{t("Borrar para siempre", "Delete forever")}</button>
            <button type="button" className="boton liso" onClick={() => setBorrar(null)}>{t("Conservarla", "Keep it")}</button>
          </div>
        </form>
      )}
    </div>
  );
}

function Seguidos() {
  const [lista, setLista] = useState<string[]>([]);
  useEffect(() => {
    pedir<string[]>("/seguidos").then(setLista, () => undefined);
  }, []);
  if (!lista.length) return null;
  return (
    <p style={{ marginTop: 16 }}>
      {t("Sigues a", "You follow")}: {lista.map((n, i) => <span key={n}>{i > 0 && ", "}<Link to="/u/$nombre" params={{ nombre: n }} className="enlace">{n}</Link></span>)}
    </p>
  );
}

function Preferencias() {
  const a = useAjustes();
  return (
    <div>
      <h2 style={{ marginBottom: 12 }}>{t("Al jugar", "While playing")}</h2>
      <Interruptor activo={a.sonido} cambiar={(sonido) => { ajustar({ sonido }); if (sonido) sonar("fin"); }}>{t("Sonido", "Sound")}</Interruptor>
      <Interruptor activo={a.vibrar} cambiar={(vibrar) => ajustar({ vibrar })}>{t("Vibración", "Vibration")}</Interruptor>
      <Interruptor activo={a.quieto} cambiar={(quieto) => ajustar({ quieto })}>{t("Menos movimiento", "Less motion")}</Interruptor>
    </div>
  );
}
