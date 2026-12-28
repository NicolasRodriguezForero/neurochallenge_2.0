import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import "./index.css";

import { cargarSesion } from "./hooks/useAuth";
import { aplicarAjustes } from "./motor/ajustes";
import { cargarConfig } from "./motor/config";
import { idiomaActual } from "./motor/idioma";
// Import the generated route tree
import { routeTree } from "./routeTree.gen";

// Create a new router instance
const router = createRouter({ routeTree, scrollRestoration: true });

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

document.documentElement.lang = idiomaActual();
aplicarAjustes();
void cargarSesion();
void cargarConfig();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  // Espera a que la portada termine: guarda todos los juegos y competiría con ella.
  // Si falla, todo funciona igual, salvo jugar sin conexión.
  window.addEventListener("load", () =>
    setTimeout(() => navigator.serviceWorker.register("/sw.js").catch(() => undefined), 4000)
  );

const raiz = document.getElementById("root")!;

/* Se pinta cuando la página ya está lista: antes se veía el pie solo, y después saltaba.
 * Mientras tanto se lee la versión que escribió prerender.mjs, si la hay. */
async function arrancar() {
  await router.load().catch(() => undefined); // si falla, lo muestra la página de error
  if (document.documentElement.classList.contains("en-espera")) {
    raiz.textContent = "";
    document.documentElement.classList.remove("en-espera");
  }
  ReactDOM.createRoot(raiz).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
}
void arrancar();
