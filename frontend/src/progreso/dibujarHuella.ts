import { crearAzar } from "@/motor/azar";

export interface Trozo {
  nombre: string;
  marca: string;
  /** De 0 a 100. */
  puntos: number;
  color: string;
}

interface Datos {
  fecha: string;
  titulo: string;
  total: number;
  trozos: Trozo[];
}

const RAYOS = 72;

/**
 * Figura única del día: tres anillos, uno por juego. Lo largo de los rayos sale
 * de los puntos; su forma, de la fecha y del resultado exacto.
 */
export function dibujarHuella(lienzo: HTMLCanvasElement, datos: Datos, vertical = false) {
  const ancho = 1080;
  const alto = vertical ? 1920 : 1080;
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d")!;
  const letra = (peso: number, tamano: number) => `${peso} ${tamano}px "Plus Jakarta Sans Variable", sans-serif`;
  ctx.fillStyle = "#050A0F";
  ctx.fillRect(0, 0, ancho, alto);

  const cx = ancho / 2;
  const cy = vertical ? 850 : 470;
  const escala = vertical ? 1.2 : 1;
  ctx.lineCap = "round";
  datos.trozos.forEach(({ color, puntos, marca, nombre }, anillo) => {
    const azar = crearAzar(`${datos.fecha}:${nombre}:${marca}`);
    const [f1, f2, giro] = [2 + Math.floor(azar() * 4), 5 + Math.floor(azar() * 6), azar() * 6];
    const base = (118 + anillo * 92) * escala;
    ctx.strokeStyle = color;
    ctx.lineWidth = 7 * escala;
    for (let i = 0; i < RAYOS; i++) {
      const a = (i / RAYOS) * Math.PI * 2;
      const onda = 0.55 + 0.25 * Math.sin(f1 * a + giro) + 0.2 * Math.sin(f2 * a - giro);
      const largo = (6 + 74 * (0.12 + 0.88 * (puntos / 100)) * onda) * escala;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * base, cy + Math.sin(a) * base);
      ctx.lineTo(cx + Math.cos(a) * (base + largo), cy + Math.sin(a) * (base + largo));
      ctx.stroke();
    }
  });

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#EAF1F7";
  ctx.font = letra(800, 104 * escala);
  ctx.fillText(String(datos.total), cx, cy + 6);

  // Pie: qué se jugó y dónde
  const yPie = vertical ? 1500 : 960;
  const columna = ancho / 3;
  datos.trozos.forEach(({ color, nombre, marca }, i) => {
    const x = columna * (i + 0.5);
    ctx.fillStyle = color;
    ctx.font = letra(800, 30);
    ctx.fillText(nombre, x, yPie);
    ctx.fillStyle = "#EAF1F7";
    ctx.font = letra(600, 26);
    ctx.fillText(marca, x, yPie + 40, columna - 30);
  });
  ctx.fillStyle = "#93A4B5";
  ctx.font = letra(600, 28);
  ctx.textAlign = "left";
  ctx.fillText(datos.titulo, 48, vertical ? 180 : 52);
  ctx.textAlign = "right";
  ctx.fillText("neuro-challenge.online", ancho - 48, vertical ? 180 : 52);
}

export const aArchivo = (lienzo: HTMLCanvasElement, nombre: string) =>
  new Promise<File>((listo, falla) =>
    lienzo.toBlob(
      (blob) => (blob ? listo(new File([blob], nombre, { type: "image/png" })) : falla(new Error("sin imagen"))),
      "image/png"
    )
  );
