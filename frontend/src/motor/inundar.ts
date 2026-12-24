import { sinMovimiento } from "./ajustes";

/** El color crece desde donde se tocó hasta llenar la pantalla; debajo cambia la página. */
export function inundar(e: { clientX: number; clientY: number }, color: string, ir: () => void) {
  if (sinMovimiento() || !document.body.animate) return ir();
  const capa = document.createElement("div");
  capa.className = "inundacion";
  capa.style.background = color;
  document.body.append(capa);
  // Con teclado no hay coordenadas: crece desde el centro
  const x = e.clientX || innerWidth / 2;
  const y = e.clientY || innerHeight / 2;
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const crecer = capa.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
    { duration: 380, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" }
  );
  const quitar = () => capa.remove();
  crecer.onfinish = () => {
    ir();
    capa.animate({ opacity: [1, 0] }, { duration: 220, delay: 90, fill: "forwards" }).onfinish = quitar;
  };
  // Si la pestaña se oculta a mitad de camino, la capa no se queda puesta
  setTimeout(quitar, 1500);
}
