import { pedir } from "./api";
import { entradaActual, entradaDeRanking } from "./entrada";
import { uuid, type Firma } from "./firma";
import { contarPartida, guardarPartida, marcarSubida, type Modo } from "@/progreso/partidas";

interface Hecha {
  juego: string;
  modo: Modo;
  valor: number;
  fecha?: string;
  firma: Firma | null;
  conCuenta: boolean;
}

/** Guarda en el navegador y, si hay firma, en el servidor. Devuelve el percentil si lo hay. */
export async function guardar({ juego, modo, valor, fecha, firma, conCuenta }: Hecha) {
  const id = firma?.id ?? uuid();
  guardarPartida({
    id, juego, modo, valor, fecha: fecha ?? null, entrada: entradaActual(),
    creada: new Date().toISOString(),
  });
  contarPartida();
  if (!firma) return null;
  try {
    const { percentil } = await pedir<{ percentil: number | null }>(
      `/partidas/${id}/resultado`, "POST",
      { token: firma.token, valor, entrada: entradaDeRanking() }
    );
    if (conCuenta) marcarSubida(id);
    return percentil;
  } catch {
    return null; // queda en el navegador y se sube al sincronizar
  }
}
