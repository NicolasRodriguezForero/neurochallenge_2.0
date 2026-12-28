import { lazy } from "react";
import { crearAzar, elegir } from "./azar";
import type { Texto } from "./idioma";
import type { Definicion, Familia, Micro, PropsJuego, Variante } from "./tipos";

/*
 * Un juego nuevo es una carpeta en src/juegos/ con definicion.ts, logica.ts y
 * Vista.tsx. Aparece solo en el catálogo: aquí no hay que registrar nada.
 */
const definiciones = import.meta.glob<Definicion>("../juegos/*/definicion.ts", {
  eager: true,
  import: "default",
});
const vistas = import.meta.glob<{ default: React.ComponentType<PropsJuego> }>(
  "../juegos/*/Vista.tsx"
);
const micros = import.meta.glob<Micro>("../juegos/*/Micro.tsx", {
  import: "default",
});

export const JUEGOS: Definicion[] = Object.values(definiciones).sort(
  (a, b) => a.orden - b.orden
);

export const juegoDe = (slug: string) => JUEGOS.find((j) => j.slug === slug);

export const VISTAS = Object.fromEntries(
  JUEGOS.map((j) => [j.slug, lazy(vistas[`../juegos/${j.slug}/Vista.tsx`])])
);

/** Descarga el juego antes de que se necesite. */
export const precargar = (slug: string) =>
  vistas[`../juegos/${slug}/Vista.tsx`]?.();

export const cargarMicros = async (apagados: string[] = []) =>
  Promise.all(
    Object.entries(micros)
      .map(([ruta, cargar]) => ({ slug: ruta.split("/")[2], cargar }))
      .filter(({ slug }) => !apagados.includes(slug))
      .map(async ({ slug, cargar }) => ({ slug, ...(await cargar()) }))
  );

export const FAMILIAS: Record<Familia, { nombre: Texto; lema: Texto; color: string }> = {
  reflejos: { nombre: { es: "Reflejos", en: "Reflexes" }, lema: { es: "Responder rápido cuando algo cambia.", en: "Responding fast when something changes." }, color: "var(--reflejos)" },
  memoria: { nombre: { es: "Memoria", en: "Memory" }, lema: { es: "Recordar lo que acabas de ver.", en: "Remembering what you just saw." }, color: "var(--memoria)" },
  atencion: { nombre: { es: "Atención", en: "Attention" }, lema: { es: "Concentrarte sin caer en la trampa.", en: "Focusing without falling for the trick." }, color: "var(--atencion)" },
  coordinacion: { nombre: { es: "Coordinación", en: "Coordination" }, lema: { es: "Que el ojo y la mano trabajen juntos.", en: "Getting eye and hand to work together." }, color: "var(--coordinacion)" },
  estrategia: { nombre: { es: "Estrategia", en: "Strategy" }, lema: { es: "Pensar bien antes de decidir.", en: "Thinking before you decide." }, color: "var(--estrategia)" },
};

export const colorDe = (j: Definicion) => FAMILIAS[j.familia].color;

/* --- Fechas y selección. El backend repite estas reglas en app/catalogo.py --- */

/** Fecha local en formato AAAA-MM-DD. */
export const fechaDe = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");

export function sumarDias(fecha: string, dias: number) {
  const d = new Date(`${fecha}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return fechaDe(d);
}

const ordenar = (lista: string[]) => lista.sort((a, b) => (a < b ? -1 : 1));

/** Tres juegos de familias distintas, iguales para todos en la fecha. */
export function rondaDe(fecha: string): Definicion[] {
  const azar = crearAzar(`diaria:${fecha}`);
  const familias = new Map<string, string[]>();
  for (const slug of ordenar(JUEGOS.filter((j) => j.diaria).map((j) => j.slug))) {
    const { familia } = juegoDe(slug)!;
    familias.set(familia, [...(familias.get(familia) ?? []), slug]);
  }
  const libres = ordenar([...familias.keys()]);
  return [0, 1, 2].map(() => {
    const familia = elegir(azar, libres);
    libres.splice(libres.indexOf(familia), 1);
    return juegoDe(elegir(azar, familias.get(familia)!))!;
  });
}

export function lunesDe(fecha: string) {
  const dia = new Date(`${fecha}T12:00:00`).getDay();
  return sumarDias(fecha, -((dia + 6) % 7));
}

export function retoDeLaSemana(fecha: string) {
  const pares = ordenar(
    JUEGOS.flatMap((j) => j.variantes.map((v) => `${j.slug}/${v}`))
  );
  const [slug, variante] = elegir(crearAzar(`semana:${lunesDe(fecha)}`), pares).split("/");
  return { juego: juegoDe(slug)!, variante: variante as Variante };
}

export const VARIANTES: Record<Variante, { nombre: Texto; regla: Texto }> = {
  espejo: {
    nombre: { es: "en espejo", en: "mirrored" },
    regla: { es: "Todo está al revés, de izquierda a derecha.", en: "Everything is flipped left to right." },
  },
  oscuras: {
    nombre: { es: "a oscuras", en: "in the dark" },
    regla: { es: "Solo ves lo que está cerca de tu dedo o cursor.", en: "You only see what is near your finger or cursor." },
  },
  doble: {
    nombre: { es: "al doble", en: "double speed" },
    regla: { es: "Todo va al doble de velocidad.", en: "Everything runs twice as fast." },
  },
};
