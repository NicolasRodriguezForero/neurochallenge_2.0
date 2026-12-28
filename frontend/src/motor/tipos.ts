import type { Texto } from "./idioma";

export type Familia =
  | "reflejos"
  | "memoria"
  | "atencion"
  | "coordinacion"
  | "estrategia";

/** Cambios de regla del reto de la semana. */
export type Variante = "espejo" | "oscuras" | "doble";

export type Entrada = "tactil" | "raton" | "teclado";

/** Un punto del recorrido para el fantasma: [ms, x, y], con x e y de 0 a 1000. */
export type Punto = [number, number, number];

export interface Definicion {
  slug: string;
  familia: Familia;
  /** Lugar en el catálogo. */
  orden: number;
  nombre: Texto;
  /** Pregunta o invitación que abre el juego. */
  gancho: Texto;
  /** Qué se hace, en una frase. */
  accion: Texto;
  /** Cómo se juega, en dos o tres pasos que entienda quien nunca ha jugado. */
  pasos: Texto[];
  /** Cuándo se acaba la partida. */
  termina: Texto;
  /** "s" guarda milisegundos y muestra segundos. */
  unidad: Texto;
  menorEsMejor: boolean;
  /** Valores que dan 0 y 100 puntos. */
  escala: [peor: number, mejor: number];
  /** Fuera de este rango el servidor rechaza el resultado. */
  limites: [min: number, max: number];
  /** Milisegundos de la partida más corta posible, contando perder al inicio. */
  duracionMinima: number;
  diaria: boolean;
  sala: boolean;
  variantes: Variante[];
  /** Se puede competir contra el recorrido grabado de otra persona. */
  fantasma?: boolean;
  /** Cambia cuando un ajuste de reglas vuelve incomparables los resultados. */
  version: number;
}

export interface PropsJuego {
  /** Misma semilla, misma partida. */
  semilla: string;
  /** Versión corta para la ronda diaria y las salas. */
  corta: boolean;
  /** 1 es normal; 2, doble velocidad. */
  velocidad: number;
  espejo: boolean;
  fantasma?: Punto[];
  /** Texto de la esquina: nivel, tiempo o cuenta. */
  marcar: (texto: string) => void;
  registrar: (x: number, y: number) => void;
  terminar: (valor: number) => void;
}

export interface PropsMicro {
  semilla: string;
  /** Milisegundos disponibles. */
  tiempo: number;
  resolver: (gano: boolean) => void;
}

/** Un microjuego de Ráfaga. Lo exporta `Micro.tsx` en la carpeta del juego. */
export interface Micro {
  orden: Texto;
  /** Si se acaba el tiempo sin tocar: ganar o perder. Por defecto se pierde. */
  aguantar?: (semilla: string) => boolean;
  Vista: React.ComponentType<PropsMicro>;
}
