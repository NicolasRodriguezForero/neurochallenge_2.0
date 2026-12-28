/*
 * Último paso de la compilación. Deja:
 * - index.html, juegos.html, juegos/eco.html...: páginas ya escritas, con sus estilos
 *   dentro. Se leen sin esperar al JavaScript. La lista está en src/prerender.tsx.
 * - app.html: la página vacía, para las demás direcciones.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { escribir, PAGINAS } from "./dist-ssr/prerender.js";

// Quien eligió inglés no ve pasar el texto en español, y cada quien ve su tema desde el inicio
const GUION = `try{var d=document.documentElement;if(localStorage.getItem('nc-idioma')==='en')d.className='en-espera';d.dataset.tema=JSON.parse(localStorage.getItem('nc-ajustes')||'{}').tema||'base'}catch(e){}`;

// La política de contenido solo deja correr este guion si conoce su huella
const huella = `sha256-${createHash("sha256").update(GUION).digest("base64")}`;
if (!readFileSync("nginx.production.conf", "utf8").includes(huella))
  throw new Error(`Falta '${huella}' en script-src de nginx.production.conf`);

const cambiar = (html, viejo, nuevo) => {
  if (!html.match(viejo)) throw new Error(`No se encontró ${viejo} en index.html`);
  return html.replace(viejo, () => nuevo);
};
const precarga = (archivo) =>
  archivo.endsWith(".js")
    ? `<link rel="modulepreload" crossorigin href="/${archivo}">`
    : `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${archivo}">`;

const fuentes = readdirSync("dist/assets").filter((f) => /^(inter|plus-jakarta-sans)-latin-wght-normal/.test(f));
const pagina = cambiar(readFileSync("dist/index.html", "utf8"), "</title>", `</title>\n    ${fuentes.map((f) => precarga(`assets/${f}`)).join("\n    ")}`);
writeFileSync("dist/app.html", pagina);

const manifiesto = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
const entrada = manifiesto["index.html"];
const estilos = readFileSync(`dist/${entrada.css[0]}`, "utf8");

/** Lo que una ruta pide después de arrancar: así se descarga a la vez que el arranque. */
function piezasDe(archivo) {
  const clave = Object.keys(manifiesto).find((c) => c.startsWith(`src/routes/${archivo}`));
  if (!clave) throw new Error(`No se encontró la pieza de ${archivo} en el manifiesto`);
  const piezas = new Set();
  const seguir = (c) => {
    const pieza = manifiesto[c];
    if (pieza === entrada || piezas.has(pieza.file)) return;
    piezas.add(pieza.file);
    pieza.imports?.forEach(seguir);
  };
  seguir(clave);
  return [...piezas];
}

mkdirSync("dist/juegos", { recursive: true });
for (const [ruta, archivo] of PAGINAS) {
  const cabeza = `${piezasDe(archivo).map(precarga).join("\n    ")}\n    <style>${estilos}</style>\n    <script>${GUION}</script>`;
  const html = cambiar(pagina, /<link rel="stylesheet"[^>]*>/, cabeza);
  const texto = await escribir(ruta);
  if (!/<h[12]/.test(texto)) throw new Error(`${ruta} salió vacía`);
  writeFileSync(`dist${ruta === "/" ? "/index" : ruta}.html`, cambiar(html, '<div id="root"></div>', `<div id="root">${texto}</div>`));
}

rmSync("dist/.vite", { recursive: true });
rmSync("dist-ssr", { recursive: true });
