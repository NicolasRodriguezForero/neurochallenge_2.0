import { ajustes } from "./ajustes";
import type { Familia } from "./tipos";

/* Todo el sonido se genera aquí: no hay archivos que descargar. */

const TIMBRES: Record<Familia, { onda: OscillatorType; base: number }> = {
  reflejos: { onda: "triangle", base: 392 },
  memoria: { onda: "sine", base: 330 },
  atencion: { onda: "square", base: 294 },
  coordinacion: { onda: "triangle", base: 262 },
  estrategia: { onda: "sine", base: 220 },
};

// Escala pentatónica: cualquier racha de aciertos suena afinada
const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

let contexto: AudioContext | undefined;
let familia: Familia = "reflejos";

export const afinar = (f: Familia) => (familia = f);

function nota(
  frecuencia: number,
  { dura = 0.12, en = 0, volumen = 0.1, onda = TIMBRES[familia].onda } = {}
) {
  contexto ??= new AudioContext();
  if (contexto.state === "suspended") void contexto.resume();
  const t = contexto.currentTime + en;
  const oscilador = contexto.createOscillator();
  const ganancia = contexto.createGain();
  oscilador.type = onda;
  oscilador.frequency.value = frecuencia;
  // Las ondas cuadradas suenan más fuerte a igual volumen
  const tope = onda === "square" ? volumen * 0.4 : volumen;
  ganancia.gain.setValueAtTime(0, t);
  ganancia.gain.linearRampToValueAtTime(tope, t + 0.006);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  oscilador.connect(ganancia).connect(contexto.destination);
  oscilador.start(t);
  oscilador.stop(t + dura + 0.02);
}

const grado = (paso: number) =>
  TIMBRES[familia].base * 2 ** (ESCALA[Math.min(paso, ESCALA.length - 1)] / 12);

type Sonido = "toque" | "bien" | "mal" | "fin" | "record" | "tic";

/** `paso` sube la nota: los aciertos seguidos arman una melodía. */
export function sonar(sonido: Sonido, paso = 0) {
  if (ajustes().vibrar && "vibrate" in navigator) {
    if (sonido === "mal") navigator.vibrate([30, 40, 30]);
    else if (sonido === "bien") navigator.vibrate(12);
    else if (sonido === "record") navigator.vibrate([15, 50, 15, 50, 40]);
  }
  if (!ajustes().sonido) return;
  try {
    if (sonido === "toque") nota(grado(paso), { dura: 0.08, volumen: 0.06 });
    if (sonido === "bien") nota(grado(paso), { dura: 0.16 });
    if (sonido === "tic") nota(880, { dura: 0.05, volumen: 0.07, onda: "sine" });
    if (sonido === "mal") {
      nota(140, { dura: 0.18, onda: "triangle", volumen: 0.14 });
      nota(98, { dura: 0.24, en: 0.06, onda: "triangle", volumen: 0.14 });
    }
    if (sonido === "fin") [0, 2, 4].forEach((g, i) => nota(grado(g), { en: i * 0.08, dura: 0.22 }));
    if (sonido === "record")
      [0, 2, 3, 5, 7].forEach((g, i) => nota(grado(g), { en: i * 0.09, dura: 0.3 }));
  } catch {
    // sin audio disponible el juego sigue igual
  }
}
