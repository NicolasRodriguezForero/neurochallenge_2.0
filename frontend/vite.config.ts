import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";

/**
 * Escribe sw.js con la lista de archivos de esta compilación. Guarda todos los
 * juegos para practicar sin conexión; la API nunca pasa por la caché.
 */
function sinConexion(): Plugin {
  return {
    name: "sin-conexion",
    apply: "build",
    generateBundle(_, paquete) {
      const archivos = Object.keys(paquete)
        .filter((f) => /\.(js|css)$/.test(f) || /latin-wght.*\.woff2$/.test(f))
        .filter((f) => !/(cyrillic|greek|vietnamese|latin-ext)/.test(f))
        .map((f) => `/${f}`);
      const version = archivos.join().split("").reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: `const CACHE = "nc-${version}";
const ARCHIVOS = ${JSON.stringify(["/app.html", "/favicon.svg?v=2", "/manifest.webmanifest", ...archivos])};
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((claves) => Promise.all(claves.filter((k) => k.startsWith("nc-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || /^\\/(api|r)\\//.test(url.pathname)) return;
  // Páginas: primero la red, para recibir la versión nueva; sin ella, la guardada
  if (e.request.mode === "navigate") return e.respondWith(fetch(e.request).catch(() => caches.match("/app.html")));
  if (url.pathname.startsWith("/assets/")) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
  else e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
`,
      });
    },
  };
}

const api = { target: process.env.API_PRUEBA ?? "http://localhost:8000", changeOrigin: true, ws: true };

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    TanStackRouterVite({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    sinConexion(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: { proxy: { "/api": api, "^/r/": api } },
  preview: { proxy: { "/api": api, "^/r/": api } },
});
