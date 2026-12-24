import { useEffect, useRef, useState } from "react";
import { alTocar } from "@/motor/entrada";
import { t } from "@/motor/idioma";
import { useCuadros, useReloj } from "@/motor/reloj";
import { sonar } from "@/motor/sonido";
import type { PropsJuego } from "@/motor/tipos";
import { avanzar, crearEstado, PACIENCIA, posicion, soltar } from "./logica";

export default function Vista({ semilla, velocidad, fantasma, marcar, registrar, terminar }: PropsJuego) {
  const [estado] = useState(() => crearEstado(semilla));
  const [saltos, setSaltos] = useState(0);
  const [perdio, setPerdio] = useState(false);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const camara = useRef({ x: 0, y: -90 });
  const estela = useRef<{ x: number; y: number }[]>([]);
  const reloj = useReloj();

  useEffect(() => {
    marcar(t(`${saltos} saltos`, `${saltos} jumps`));
  }, [saltos, marcar]);

  useCuadros(true, (total, paso) => {
    if (!perdio && avanzar(estado, paso * velocidad)) {
      registrar(estado.actual / 1000, 0);
      sonar("bien", (estado.actual - 1) % 9);
      setSaltos(estado.actual);
    }
    if (estado.perdio && !perdio) {
      setPerdio(true);
      sonar("mal");
      reloj.luego(650, () => terminar(estado.actual));
    }
    pintar(total);
  });

  function pintar(total: number) {
    const c = lienzo.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const escala = Math.min(2, devicePixelRatio || 1);
    const [ancho, alto] = [c.clientWidth, c.clientHeight];
    if (c.width !== Math.round(ancho * escala) || c.height !== Math.round(alto * escala)) {
      c.width = Math.round(ancho * escala);
      c.height = Math.round(alto * escala);
    }
    const css = getComputedStyle(c);
    const color = css.getPropertyValue("--color").trim() || css.color;
    const tenue = css.getPropertyValue("--linea");

    // La cámara mira entre la órbita actual y la siguiente
    const [a, b] = [estado.orbitas[estado.actual], estado.orbitas[estado.actual + 1]];
    const meta = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    camara.current.x += (meta.x - camara.current.x) * 0.09;
    camara.current.y += (meta.y - camara.current.y) * 0.09;
    const zoom = Math.min(1.25, alto / 430, ancho / 340);
    ctx.setTransform(escala * zoom, 0, 0, escala * zoom, (c.width / 2) - camara.current.x * escala * zoom, (c.height / 2) - camara.current.y * escala * zoom);
    ctx.clearRect(camara.current.x - 1000, camara.current.y - 1000, 2000, 2000);

    const circulo = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
    };
    for (let i = Math.max(0, estado.actual - 1); i < estado.actual + 4; i++) {
      const o = estado.orbitas[i];
      circulo(o.x, o.y, o.radio);
      ctx.strokeStyle = i === estado.actual + 1 ? color : tenue;
      ctx.lineWidth = i === estado.actual + 1 ? 5 : 3;
      ctx.stroke();
    }
    // El arco muestra cuánto falta para que la órbita se cierre
    if (!estado.vuelo) {
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.radio, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - estado.espera / PACIENCIA));
      ctx.strokeStyle = css.color;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    if (fantasma) {
      const primero = fantasma[0]?.[0] ?? 0;
      const vistos = fantasma.filter(([ms]) => ms - primero <= total - 1500).length;
      const o = estado.orbitas[vistos];
      if (o) {
        ctx.setLineDash([6, 6]);
        circulo(o.x, o.y, o.radio + 9);
        ctx.strokeStyle = css.getPropertyValue("--suave");
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    const p = posicion(estado);
    estela.current = [...estela.current.slice(-14), p];
    estela.current.forEach((e, i) => {
      ctx.globalAlpha = (i / 15) * 0.5;
      circulo(e.x, e.y, (i / 15) * 9);
      ctx.fillStyle = color;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    circulo(p.x, p.y, 10);
    ctx.fillStyle = estado.perdio ? css.getPropertyValue("--espera") : css.color;
    ctx.fill();
  }

  return (
    <button
      className="lleno"
      aria-label={t("Soltarse", "Let go")}
      {...alTocar(() => {
        if (!estado.vuelo && !estado.perdio) sonar("toque", 0);
        soltar(estado);
      })}
    >
      <canvas ref={lienzo} className="lleno" style={{ color: "var(--texto)" }} />
      {saltos === 0 && (
        <span className="nota" style={{ position: "absolute", bottom: 20, left: 16, right: 16 }}>
          {t("Toca para soltarte cuando apuntes al anillo de color.", "Tap to let go when you're aimed at the colored ring.")}
        </span>
      )}
    </button>
  );
}
