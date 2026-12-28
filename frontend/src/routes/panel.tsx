import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import useAuth from "@/hooks/useAuth";
import { mensajeDe, pedir } from "@/motor/api";
import { idiomaActual, t, type Texto } from "@/motor/idioma";

export const Route = createFileRoute("/panel")({ component: Panel });

type Estado = "constante" | "activa" | "ocasional" | "nueva" | "inactiva" | "suspendida";

interface Cuenta {
  id: string;
  username: string;
  creada: string;
  ultima: string | null;
  partidas: number;
  estado: Estado;
  admin: boolean;
}

interface Respuesta {
  resumen: Partial<Record<Estado, number>>;
  recientes: number;
  cuentas: Cuenta[];
  hay_mas: boolean;
}

/* Los días están en backend/app/api/routes/admin.py */
const ESTADOS: Record<Estado, { uno: Texto; varios: Texto; regla: Texto }> = {
  activa: { uno: { es: "Activa", en: "Active" }, varios: { es: "Activas", en: "Active" }, regla: { es: "Jugaron en los últimos 10 días. Incluye las constantes.", en: "Played in the last 10 days. Includes the regular ones." } },
  constante: { uno: { es: "Constante", en: "Regular" }, varios: { es: "Constantes", en: "Regular" }, regla: { es: "Jugaron en los últimos 3 días.", en: "Played in the last 3 days." } },
  ocasional: { uno: { es: "Ocasional", en: "Occasional" }, varios: { es: "Ocasionales", en: "Occasional" }, regla: { es: "Jugaron hace entre 10 y 30 días.", en: "Played 10 to 30 days ago." } },
  nueva: { uno: { es: "Sin estrenar", en: "Not started" }, varios: { es: "Sin estrenar", en: "Not started" }, regla: { es: "Creadas hace menos de 30 días. No han jugado.", en: "Created less than 30 days ago. Haven't played." } },
  inactiva: { uno: { es: "Inactiva", en: "Inactive" }, varios: { es: "Inactivas", en: "Inactive" }, regla: { es: "Llevan más de 30 días sin jugar.", en: "Haven't played in over 30 days." } },
  suspendida: { uno: { es: "Suspendida", en: "Suspended" }, varios: { es: "Suspendidas", en: "Suspended" }, regla: { es: "No pueden entrar ni salen en rankings.", en: "Can't log in or appear in rankings." } },
};

const fecha = (f: string) =>
  new Date(f).toLocaleDateString(idiomaActual() === "es" ? "es-CO" : "en-US", { day: "numeric", month: "short", year: "numeric" });

function hace(f: string | null) {
  if (!f) return t("No ha jugado", "Hasn't played");
  const dias = Math.max(0, Math.floor((Date.now() - Date.parse(f)) / 86_400_000));
  if (!dias) return t("Jugó hoy", "Played today");
  return dias === 1 ? t("Jugó hace 1 día", "Played 1 day ago") : t(`Jugó hace ${dias} días`, `Played ${dias} days ago`);
}

function Panel() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className="vista nota">{t("Un momento", "One moment")}</p>;
  if (!user?.is_superuser)
    return (
      <section className="vista">
        <h1>{t("Solo para administración", "Administrators only")}</h1>
        <p className="nota" style={{ marginTop: 14 }}>{t("Tu cuenta no tiene permiso para ver esta página.", "Your account doesn't have permission to see this page.")}</p>
      </section>
    );
  return <Cuentas />;
}

function Cuentas() {
  const [datos, setDatos] = useState<Respuesta | null>(null);
  const [estado, setEstado] = useState<Estado | null>(null);
  const [texto, setTexto] = useState("");
  const [buscar, setBuscar] = useState("");
  const [pagina, setPagina] = useState(0);
  const [aviso, setAviso] = useState<{ texto: string; bien?: boolean } | null>(null);
  const [borrando, setBorrando] = useState<Cuenta | null>(null);
  const pedido = useRef(0);

  const cargar = useCallback(async () => {
    const este = ++pedido.current;
    const filtros = new URLSearchParams({ pagina: String(pagina) });
    if (estado) filtros.set("estado", estado);
    if (buscar) filtros.set("buscar", buscar);
    try {
      const nuevos = await pedir<Respuesta>(`/admin/cuentas?${filtros}`);
      // Una respuesta lenta no pisa a la del último filtro
      if (este === pedido.current) setDatos(nuevos);
    } catch (e) {
      if (este === pedido.current) setAviso({ texto: mensajeDe(e) });
    }
  }, [estado, buscar, pagina]);

  useEffect(() => void cargar(), [cargar]);

  async function cambiar(accion: () => Promise<unknown>, bien: string) {
    try {
      await accion();
      setAviso({ texto: bien, bien: true });
    } catch (e) {
      setAviso({ texto: mensajeDe(e) });
    }
    await cargar();
  }

  const suspender = (c: Cuenta, suspendida: boolean) =>
    cambiar(
      () => pedir(`/admin/cuentas/${c.id}/suspension`, "PUT", { suspendida }),
      suspendida ? t(`La cuenta de ${c.username} quedó suspendida.`, `${c.username} is now suspended.`) : t(`La cuenta de ${c.username} funciona de nuevo.`, `${c.username} can log in again.`)
    );

  const filtrar = (nuevo: Estado | null) => {
    setPagina(0);
    setEstado(nuevo);
  };

  if (!datos)
    return (
      <section className="vista">
        <h1>{t("Panel", "Panel")}</h1>
        <p className={aviso ? "aviso mal" : "nota"} style={{ marginTop: 20 }}>{aviso?.texto ?? t("Cargando las cuentas", "Loading accounts")}</p>
      </section>
    );

  const cuantas = (e: Estado) => (datos.resumen[e] ?? 0) + (e === "activa" ? (datos.resumen.constante ?? 0) : 0);
  const total = Object.values(datos.resumen).reduce((a, b) => a + b, 0);

  return (
    <section className="vista panel">
      <h1>{t("Panel", "Panel")}</h1>
      <p className="total">
        <strong className="cifra">{total}</strong>
        <span>
          {total === 1 ? t("cuenta creada", "account created") : t("cuentas creadas", "accounts created")}
          <small>{t(`${datos.recientes} en los últimos 7 días`, `${datos.recientes} in the last 7 days`)}</small>
        </span>
      </p>

      <div className="grupos">
        {(Object.keys(ESTADOS) as Estado[]).map((e) => (
          <button key={e} data-estado={e} aria-pressed={estado === e} onClick={() => filtrar(estado === e ? null : e)}>
            <span className="cifra">{cuantas(e)}</span>
            <strong>{t(ESTADOS[e].varios)}</strong>
            <small>{t(ESTADOS[e].regla)}</small>
          </button>
        ))}
      </div>

      <div className="cuentas-titulo">
        <h2>{estado ? t(ESTADOS[estado].varios) : t("Todas las cuentas", "All accounts")}</h2>
        {estado && <button className="boton liso" onClick={() => filtrar(null)}>{t("Ver todas", "See all")}</button>}
      </div>
      <form className="unirse" onSubmit={(e) => { e.preventDefault(); setPagina(0); setBuscar(texto.trim()); }}>
        <label className="campo">
          <span>{t("Buscar por nombre de jugador", "Search by player name")}</span>
          <input type="search" maxLength={20} value={texto} onChange={(e) => { setTexto(e.target.value); if (!e.target.value) { setPagina(0); setBuscar(""); } }} />
        </label>
        <button className="boton sec">{t("Buscar", "Search")}</button>
      </form>
      <div role="status">{aviso && <p className={`aviso ${aviso.bien ? "bien" : "mal"}`}>{aviso.texto}</p>}</div>

      {datos.cuentas.length === 0 && <p className="nota">{t("No hay cuentas aquí.", "No accounts here.")}</p>}
      <ul className="cuentas">
        {datos.cuentas.map((c) => (
          <li key={c.id}>
            <div>
              <strong>{c.username}</strong>
              <span className="estado" data-estado={c.estado}>{t(ESTADOS[c.estado].uno)}</span>
              <small>
                {hace(c.ultima)} · {c.partidas} {c.partidas === 1 ? t("partida", "game") : t("partidas", "games")} · {t("Creada el", "Created")} {fecha(c.creada)}
              </small>
            </div>
            {c.admin ? (
              <span className="nota">{t("Administración", "Administrator")}</span>
            ) : (
              <div className="acciones">
                <button className="boton sec" onClick={() => suspender(c, c.estado !== "suspendida")}>
                  {c.estado === "suspendida" ? t("Reactivar", "Reactivate") : t("Suspender", "Suspend")}
                </button>
                <button className="boton peligro" onClick={() => setBorrando(c)}>{t("Borrar", "Delete")}</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {(pagina > 0 || datos.hay_mas) && (
        <div className="acciones" style={{ marginTop: 24 }}>
          <button className="boton sec" disabled={!pagina} onClick={() => setPagina(pagina - 1)}>{t("Anteriores", "Previous")}</button>
          <button className="boton sec" disabled={!datos.hay_mas} onClick={() => setPagina(pagina + 1)}>{t("Siguientes", "Next")}</button>
        </div>
      )}
      {borrando && (
        <Borrar
          cuenta={borrando}
          cerrar={() => setBorrando(null)}
          confirmar={async () => {
            setBorrando(null);
            await cambiar(
              () => pedir(`/admin/cuentas/${borrando.id}/borrar`, "POST", { username: borrando.username }),
              t(`Se borró la cuenta de ${borrando.username}.`, `${borrando.username}'s account was deleted.`)
            );
          }}
        />
      )}
    </section>
  );
}

function Borrar({ cuenta, cerrar, confirmar }: { cuenta: Cuenta; cerrar: () => void; confirmar: () => void }) {
  const [escrito, setEscrito] = useState("");
  const ventana = useRef<HTMLDialogElement>(null);
  useEffect(() => ventana.current?.showModal(), []);
  return (
    <dialog ref={ventana} className="confirmar" aria-labelledby="borrar" onClose={cerrar}>
      <form className="formulario" onSubmit={(e) => { e.preventDefault(); if (escrito === cuenta.username) confirmar(); }}>
        <h2 id="borrar">{t(`Borrar a ${cuenta.username}`, `Delete ${cuenta.username}`)}</h2>
        <p>{t("Se borran la cuenta y todas sus partidas. No se puede deshacer. Si solo quieres que no entre, suspéndela.", "The account and all its games are deleted. This can't be undone. If you only want to keep them out, suspend it.")}</p>
        <label className="campo">
          <span>{t(`Escribe ${cuenta.username} para confirmar`, `Type ${cuenta.username} to confirm`)}</span>
          <input autoFocus autoComplete="off" value={escrito} onChange={(e) => setEscrito(e.target.value)} />
        </label>
        <div className="acciones">
          <button className="boton peligro" disabled={escrito !== cuenta.username}>{t("Borrar para siempre", "Delete forever")}</button>
          <button type="button" className="boton liso" onClick={cerrar}>{t("Conservarla", "Keep it")}</button>
        </div>
      </form>
    </dialog>
  );
}
