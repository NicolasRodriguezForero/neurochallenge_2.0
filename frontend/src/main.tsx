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

// Render the app
const rootElement = document.getElementById("root")!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>
  );
}
