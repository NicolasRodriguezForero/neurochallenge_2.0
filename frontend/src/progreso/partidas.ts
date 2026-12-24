import { crearAlmacen } from "@/motor/almacen";
import { pedir } from "@/motor/api";
import { fechaDe } from "@/motor/catalogo";
import type { Entrada } from "@/motor/tipos";

export type Modo = "practica" | "diaria" | "semana" | "rafaga" | "reto";

export interface Partida {
  id: string;
  juego: string;
  modo: Modo;
  valor: number;
  fecha: string | null;
  entrada: Entrada;
  creada: string;
  /** Ya está en la cuenta. */
  subida?: boolean;
}

const MAXIMO = 3000;
const almacen = crearAlmacen<Partida[]>("nc-partidas", []);

/** De la más vieja a la más nueva. */
export const partidas = almacen.leer;
export const usePartidas = almacen.useValor;

export const guardarPartida = (p: Partida) =>
  almacen.cambiar((lista) => [...lista, p].slice(-MAXIMO));

export const marcarSubida = (id: string) =>
  almacen.cambiar((lista) => lista.map((p) => (p.id === id ? { ...p, subida: true } : p)));

export const deJuego = (lista: Partida[], juego: string) =>
  lista.filter((p) => p.juego === juego && p.modo !== "semana");

export const deRonda = (lista: Partida[], fecha: string) =>
  lista.filter((p) => p.modo === "diaria" && p.fecha === fecha);

/** Une lo de este navegador con lo de la cuenta. */
export async function sincronizar() {
  const pendientes = partidas().filter((p) => !p.subida);
  for (let i = 0; i < pendientes.length; i += 500)
    await pedir("/progreso/importar", "POST", {
      partidas: pendientes.slice(i, i + 500).map(({ id, juego, modo, valor, fecha, entrada, creada }) => ({ id, juego, modo, valor, fecha, entrada, creada })),
    });
  const remotas = await pedir<Partida[]>("/progreso");
  const enviadas = new Set(pendientes.map((p) => p.id));
  almacen.cambiar((locales) => {
    const todas = new Map(
      locales.map((p) => [p.id, enviadas.has(p.id) ? { ...p, subida: true } : p])
    );
    for (const p of remotas) todas.set(p.id, { ...p, subida: true });
    return [...todas.values()]
      .sort((a, b) => Date.parse(a.creada) - Date.parse(b.creada))
      .slice(-MAXIMO);
  });
}

/** Al salir de la cuenta, sus partidas no se quedan en un equipo compartido. */
export const olvidarSubidas = () =>
  almacen.cambiar((lista) => lista.filter((p) => !p.subida));

/* --- Conteos anónimos: solo dicen "pasó una vez más", sin decir a quién --- */

const visitas = crearAlmacen<{ primera?: string; contados: string[] }>("nc-visitas", {
  contados: [],
});

export function contarPartida() {
  const hoy = fechaDe();
  const { primera, contados } = visitas.leer();
  const dias = primera
    ? Math.round((Date.parse(hoy) - Date.parse(primera)) / 86_400_000)
    : 0;
  const nombre = !primera
    ? "primera_partida"
    : dias === 1
      ? "regreso_dia_1"
      : dias === 7
        ? "regreso_dia_7"
        : null;
  if (!nombre || contados.includes(nombre)) return;
  visitas.cambiar((v) => ({ primera: v.primera ?? hoy, contados: [...v.contados, nombre] }));
  pedir("/conteos", "POST", { nombre }).catch(() => undefined);
}
