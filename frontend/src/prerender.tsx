import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { JUEGOS } from "./motor/catalogo";
import { routeTree } from "./routeTree.gen";

/** Páginas que se ven igual para todo el mundo al abrirlas, con el archivo de su ruta. */
export const PAGINAS: [ruta: string, archivo: string][] = [
  ["/", "index.tsx"],
  ["/juegos", "juegos/index.tsx"],
  ["/rafaga", "rafaga.tsx"],
  ["/sala", "sala/index.tsx"],
  ["/ranking", "ranking.tsx"],
  ["/privacidad", "privacidad.tsx"],
  ...JUEGOS.map((j): [string, string] => [`/juegos/${j.slug}`, "juegos/$slug.tsx"]),
];

/** Una página en HTML, para que se lea antes de descargar el JavaScript. La usa prerender.mjs. */
export async function escribir(ruta: string) {
  const router = createRouter({ routeTree, history: createMemoryHistory({ initialEntries: [ruta] }) });
  await router.load();
  return renderToString(<RouterProvider router={router} />);
}
