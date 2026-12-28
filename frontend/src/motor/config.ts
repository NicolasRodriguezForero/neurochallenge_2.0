import { useSyncExternalStore } from "react";
import { pedir } from "./api";
import { JUEGOS } from "./catalogo";

interface Config {
  google: boolean;
  /** Juegos y modos apagados desde el servidor, sin desplegar. */
  apagados: string[];
}

let config: Config = { google: false, apagados: [] };
const oyentes = new Set<() => void>();

export const cargarConfig = () =>
  pedir<Config>("/config")
    .then((nueva) => {
      config = nueva;
      oyentes.forEach((avisar) => avisar());
    })
    .catch(() => undefined); // sin servidor se juega con todo encendido

export const useConfig = () =>
  useSyncExternalStore((avisar) => {
    oyentes.add(avisar);
    return () => oyentes.delete(avisar);
  }, () => config, () => config);

export function useJuegos() {
  const { apagados } = useConfig();
  return JUEGOS.filter((j) => !apagados.includes(j.slug));
}
