import { pedir } from "./api";
import { entradaActual } from "./entrada";
import type { Modo } from "@/progreso/partidas";

export interface Firma {
  id: string;
  token: string;
  semilla: string;
  pedida: number;
}

/** Identificador firmado por el servidor. Sin él se juega igual, pero no entra al ranking. */
export const pedirFirma = (juego: string, modo: Modo, extra: { fecha?: string; reto?: string } = {}) =>
  pedir<Firma>("/partidas", "POST", { juego, modo, entrada: entradaActual(), ...extra })
    .then((f): Firma | null => ({ ...f, pedida: Date.now() }))
    .catch(() => null);

const VIGENCIA = 100 * 60_000;
export const vigente = (f: Firma | null) => !!f && Date.now() - f.pedida < VIGENCIA;

/** crypto.randomUUID solo existe en páginas seguras; esto también sirve en la red local. */
export function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
