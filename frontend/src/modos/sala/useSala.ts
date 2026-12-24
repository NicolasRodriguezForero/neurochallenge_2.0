import { useCallback, useEffect, useRef, useState } from "react";
import { useUltima } from "@/motor/reloj";

export interface Jugador {
  id: string;
  nombre: string;
  puntos: number;
  termino: boolean;
  conectado: boolean;
  anfitrion: boolean;
  valor: number | null;
}

export interface EstadoSala {
  codigo: string;
  tipo: "sala" | "duelo";
  fase: "espera" | "cuenta" | "jugando" | "posiciones" | "final";
  ronda: number;
  rondas: number;
  juego: string | null;
  semilla: string;
  /** Milisegundos que le quedaban a la fase al llegar el mensaje. */
  falta: number;
  jugadores: Jugador[];
}

const ESPERAS = [500, 1000, 2000, 4000, 8000];

/** Conexión con una sala. Si se cae, vuelve sola al mismo puesto. */
export function useSala(codigo: string, nombre: string | null, pantalla: boolean) {
  const [estado, setEstado] = useState<EstadoSala | null>(null);
  const [yo, setYo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conectado, setConectado] = useState(false);
  const socket = useRef<WebSocket>(null);
  const claveGuardada = `nc-sala-${codigo}`;

  const recibir = useUltima((mensaje: Record<string, unknown>) => {
    if (mensaje.t === "bienvenida") {
      sessionStorage.setItem(claveGuardada, String(mensaje.clave));
      setYo(String(mensaje.id));
    } else if (mensaje.t === "error") {
      setError(String(mensaje.error));
    } else if (mensaje.t === "estado") setEstado(mensaje as unknown as EstadoSala);
  });

  useEffect(() => {
    if (nombre === null && !pantalla) return;
    let vivo = true;
    let intentos = 0;
    let reintento = 0;
    let rechazada = false;

    function abrir() {
      const protocolo = location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(`${protocolo}://${location.host}/api/salas/${codigo}/ws`);
      socket.current = ws;
      ws.onopen = () => {
        intentos = 0;
        setConectado(true);
        ws.send(JSON.stringify({ t: "entrar", nombre, pantalla, clave: sessionStorage.getItem(claveGuardada) }));
      };
      ws.onmessage = (e) => {
        const mensaje = JSON.parse(e.data);
        if (mensaje.t === "error") rechazada = true;
        recibir(mensaje);
      };
      ws.onclose = () => {
        if (!vivo) return;
        setConectado(false);
        if (rechazada) return;
        if (intentos >= ESPERAS.length) return setError("sin_conexion");
        reintento = window.setTimeout(abrir, ESPERAS[intentos++]);
      };
    }
    abrir();
    return () => {
      vivo = false;
      clearTimeout(reintento);
      socket.current?.close();
    };
  }, [codigo, nombre, pantalla, claveGuardada, recibir]);

  const enviar = useCallback((mensaje: object) => {
    if (socket.current?.readyState === WebSocket.OPEN) socket.current.send(JSON.stringify(mensaje));
  }, []);

  return { estado, yo, error, conectado, enviar };
}
